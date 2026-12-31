begin;

create table public.team_accepted_booking_prices (
  id uuid primary key default gen_random_uuid(),
  query_id uuid not null references public.team_queries(id) on delete restrict,
  quote_id uuid not null references public.team_vendor_quotes(id) on delete restrict,
  revision integer not null check (revision > 0),
  trip_type text not null check (trip_type in ('domestic','international')),
  accepted_by uuid not null references public.team_members(user_id),
  accepted_at timestamptz not null default now(),
  quote_revision timestamptz not null,
  option jsonb not null,
  price jsonb not null,
  financial jsonb not null,
  unique (query_id, revision)
);
alter table public.team_accepted_booking_prices enable row level security;
revoke all on public.team_accepted_booking_prices from public, anon, authenticated, service_role;
grant select on public.team_accepted_booking_prices to authenticated;
create policy "Team reads accessible accepted booking price" on public.team_accepted_booking_prices
  for select to authenticated using (exists (
    select 1 from public.team_queries q where q.id = query_id
  ));

create function public.reject_team_accepted_price_change()
returns trigger language plpgsql set search_path = '' as $$
begin
  raise exception 'Accepted booking price revisions are immutable.' using errcode = '55000';
end;
$$;
create trigger reject_team_accepted_price_change before update or delete on public.team_accepted_booking_prices
for each row execute function public.reject_team_accepted_price_change();

create function public.accept_team_booking_price(
  p_query uuid, p_quote uuid, p_option text, p_saved_at text, p_quote_revision timestamptz
)
returns uuid language plpgsql security definer set search_path = '' as $$
declare
  customer public.team_queries;
  vendor_quote public.team_vendor_quotes;
  accepted public.team_accepted_booking_prices;
  saved jsonb;
  priced jsonb;
  choice jsonb;
  financial jsonb;
  amount_key text;
  amount numeric;
  sales numeric;
  payable numeric;
  gst numeric;
  tcs numeric;
  accepted_id uuid;
begin
  perform public.lock_itinerary_enquiry(p_query);
  select * into customer from public.team_queries where id = p_query for update;
  select * into accepted from public.team_accepted_booking_prices where query_id = p_query order by revision desc limit 1;
  if accepted.id is not null and customer.status = 'Confirmed' and accepted.quote_id = p_quote and
    accepted.quote_revision = p_quote_revision and accepted.option->>'id' = p_option then
    return accepted.id;
  end if;
  if customer.is_test or customer.status not in ('Draft','Shared') or customer.trip_type is null or accepted.id is not null then
    raise exception 'Accept a reviewed price on a classified draft booking. Existing bookings retain their agreed prices.'
      using errcode='22023';
  end if;
  if exists (select 1 from public.team_booking_finance where query_id=p_query) then
    raise exception 'This enquiry already has financial records. Reconcile the original booking amounts.' using errcode='22023';
  end if;

  select * into vendor_quote from public.team_vendor_quotes
    where id=p_quote and query_id=p_query and selected and updated_at=p_quote_revision for share;
  if not found then
    raise exception 'Select the preferred quotation and save its current prices before booking.' using errcode='40001';
  end if;
  saved := vendor_quote.itinerary->'prices';
  if p_option is null or p_saved_at is null or (saved->>'savedAt') is distinct from p_saved_at or
     (saved->>'tripType') is distinct from customer.trip_type then
    raise exception 'The saved booking prices changed. Reload and review them before accepting.' using errcode='40001';
  end if;
  select item into strict choice from jsonb_array_elements(vendor_quote.options) item where item->>'id'=p_option;
  select item into strict priced from jsonb_array_elements(saved->'options') item where item->>'optionId'=p_option;
  financial := saved->'bookingFinancials'->p_option;
  if priced->>'bookingPricingVersion' is distinct from '1' or
     priced->>'financialCalculationVersion' is distinct from '1' or
     choice #>> '{pricing,financialCalculationVersion}' is distinct from '1' or
     choice #>> '{pricing,supplierObligationsVersion}' is distinct from '1' or
     nullif(btrim(choice #>> '{pricing,bookingPricing,reviewReference}'),'') is null or
     nullif(btrim(choice #>> '{pricing,bookingPricing,reviewedKey}'),'') is null then
    raise exception 'Centralized pricing and CA verification are required.' using errcode='22023';
  end if;
  foreach amount_key in array array['landBeforeTax','flightsBeforeTax','gst','tcs','totalWithFlights','totalWithoutFlights'] loop
    if jsonb_typeof(priced->amount_key) is distinct from 'number' then
      raise exception 'The accepted price is incomplete.' using errcode='22023';
    end if;
    amount := (priced->>amount_key)::numeric;
    if amount<0 or amount>999999999999.99 or abs(amount-round(amount,2))>0.000000001 then
      raise exception 'The accepted price contains invalid monetary amounts.' using errcode='22023';
    end if;
  end loop;
  foreach amount_key in array array['supplierPayable','targetShareableProfit','projectedShareableProfit','projectedSupplierTcs','enteredMarkupPercent'] loop
    if jsonb_typeof(financial->amount_key) is distinct from 'number' then
      raise exception 'Save reviewed financial projections before accepting.' using errcode='22023';
    end if;
    amount := (financial->>amount_key)::numeric;
    if (amount_key <> 'enteredMarkupPercent' and amount<>trunc(amount)) or abs(amount)>99999999999999 or
       (amount_key <> 'projectedShareableProfit' and amount<0) then
      raise exception 'The financial projection is invalid.' using errcode='22023';
    end if;
  end loop;
  sales := round((priced->>'landBeforeTax')::numeric + (priced->>'flightsBeforeTax')::numeric,2);
  gst := round((priced->>'gst')::numeric,2);
  tcs := round((priced->>'tcs')::numeric,2);
  payable := round((priced->>'totalWithFlights')::numeric,2);
  if sales+gst+tcs<>payable or payable<=0 or round((priced->>'totalWithoutFlights')::numeric,2)>payable or
     (customer.trip_type='domestic' and tcs<>0) then
    raise exception 'Accepted customer taxes do not reconcile.' using errcode='22023';
  end if;
  if jsonb_typeof(priced->'perPerson') is distinct from 'array' then
    raise exception 'The accepted traveller allocation is missing.' using errcode='22023';
  end if;
  if not exists (select 1 from jsonb_array_elements(priced->'perPerson') person where (person->>'count')::numeric>0)
     or abs(payable - (select sum((person->>'count')::numeric*(person->>'withFlights')::numeric)
       from jsonb_array_elements(priced->'perPerson') person))>0.02 then
    raise exception 'Accepted traveller prices do not reconcile.' using errcode='22023';
  end if;

  insert into public.team_accepted_booking_prices (query_id,quote_id,revision,trip_type,accepted_by,quote_revision,option,price,financial)
    values (p_query,p_quote,1,customer.trip_type,auth.uid(),p_quote_revision,
      jsonb_build_object('id',choice->'id','name',choice->'name','hotels',coalesce(choice->'hotels','[]'::jsonb)),
      priced,financial) returning id into accepted_id;
  update public.team_queries set status='Confirmed', updated_at=clock_timestamp() where id=p_query;
  insert into public.team_booking_finance(query_id,booking_date,booked_by,sales_before_tax,customer_payable,
    vendor_payable,gst_amount,tcs_amount)
    values (p_query,(now() at time zone 'Asia/Kolkata')::date,auth.uid(),sales,payable,
      (financial->>'supplierPayable')::numeric/100,gst,tcs);
  return accepted_id;
end;
$$;
revoke all on function public.accept_team_booking_price(uuid,uuid,text,text,timestamptz) from public,anon,authenticated;
grant execute on function public.accept_team_booking_price(uuid,uuid,text,text,timestamptz) to authenticated;

create function public.guard_team_confirmed_price()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  booked_trip_type text;
begin
  select p.trip_type into booked_trip_type from public.team_accepted_booking_prices p
    where p.query_id=new.id order by p.revision desc limit 1;
  if booked_trip_type is not null and new.trip_type is distinct from booked_trip_type then
    raise exception 'Trip Type is locked to the accepted booking.' using errcode='22023';
  end if;
  if new.status='Confirmed' and (tg_op='INSERT' or old.status is distinct from new.status) and
    not new.is_test and booked_trip_type is null then
    raise exception 'Confirm the booking by accepting a reviewed price in Pricing Calculator.' using errcode='22023';
  end if;
  return new;
end;
$$;
create trigger guard_team_confirmed_price before insert or update of status,trip_type on public.team_queries
for each row execute function public.guard_team_confirmed_price();

create or replace function public.public_itinerary_snapshot(payload jsonb)
returns jsonb
language sql immutable strict
set search_path = ''
as $$
  select public.project_itinerary_json(
    case when jsonb_typeof(payload->'options') = 'array' then
      jsonb_set(payload, '{options}', coalesce((
        select jsonb_agg(case when option #>> '{prices,financialCalculationVersion}' = '1'
          then option else option #- '{prices,showCustomerTaxes}' end order by ordinal)
        from jsonb_array_elements(payload->'options') with ordinality as items(option,ordinal)
      ), '[]'::jsonb)) else payload end, '{
    "title":"string","introduction":"string","heroImageUrl":"string",
    "customerName":"string","reference":"string","destination":"string","travelDate":"string",
    "importantNotes":"string","changesMade":"string","validityDate":"string",
    "revision":{"prices":[{"name":"string","previous":"number","revised":"number"}],"sections":["string"]},
    "consultant":{"name":"string","phone":"string"},
    "inclusions":["string"],"exclusions":["string"],
    "days":[{"date":"string","meals":["string"],"title":"string","location":"string","description":"string",
      "activities":"string","overnight":"string","imageUrl":"string"}],
    "options":[{"name":"string","hotels":[{"roomCategory":"string","city":"string","name":"string",
      "stars":"string","nights":"number","imageUrl":"string"}],"prices":{
      "financialCalculationVersion":"number","showCustomerTaxes":"boolean",
      "packageLines":[{"label":"string","amount":"number"}],
      "discountInr":"number","landBeforeTax":"number","flightsBeforeTax":"number","totalWithFlights":"number",
      "totalWithoutFlights":"number","gst":"number","tcs":"number","gstRate":"number","tcsRate":"number",
      "perPerson":[{"label":"string","count":"number","originalLandPerPerson":"number","landBeforeTax":"number","withFlights":"number","withoutFlights":"number"}]
    }}]
  }'::jsonb)
$$;

create function public.guard_team_published_accepted_price()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  booked public.team_accepted_booking_prices;
  keys text[] := array['landBeforeTax','flightsBeforeTax','totalWithFlights','totalWithoutFlights','gst','tcs',
    'gstRate','tcsRate','financialCalculationVersion','showCustomerTaxes','discountInr','packageLines','perPerson'];
  field text;
  actual jsonb;
begin
  if not new.is_published then return new; end if;
  select * into booked from public.team_accepted_booking_prices p where p.query_id=new.query_id
    order by p.revision desc limit 1;
  if booked.id is null then
    if exists (select 1 from public.team_queries q where q.id=new.query_id and q.status='Confirmed') then
      raise exception 'The historical booking retains its existing published price.' using errcode='22023';
    end if;
    return new;
  end if;
  actual := new.payload #> '{options,0,prices}';
  if new.quote_id<>booked.quote_id or jsonb_array_length(new.payload->'options') is distinct from 1 or actual is null then
    raise exception 'Publish the accepted package option.' using errcode='22023';
  end if;
  foreach field in array keys loop
    if (actual->field) is distinct from (booked.price->field) then
      raise exception 'The published price must match the accepted revision.' using errcode='22023';
    end if;
  end loop;
  return new;
end;
$$;
create trigger guard_team_published_accepted_price before insert or update of payload,quote_id,is_published
on public.team_shared_itineraries for each row execute function public.guard_team_published_accepted_price();

commit;
