begin;

create table public.team_authorized_tax_reviewers (
  user_id uuid primary key references public.team_members(user_id),
  authorization_reference text not null check(length(btrim(authorization_reference)) between 1 and 500),
  active boolean not null default true
);
create table public.team_authorized_price_reviews (
  id uuid primary key default gen_random_uuid(),
  query_id uuid not null references public.team_queries(id),
  quote_id uuid not null references public.team_vendor_quotes(id),
  option_id text not null,
  trip_type text not null,
  tax_key text not null,
  quote_option jsonb not null,
  travellers jsonb,
  price jsonb not null,
  financial jsonb not null,
  reviewer uuid not null references public.team_members(user_id),
  evidence text not null,
  reviewed_at timestamptz not null default clock_timestamp()
);
create index team_tax_review_lookup on public.team_authorized_price_reviews(query_id,quote_id,option_id,reviewed_at desc);
alter table public.team_authorized_tax_reviewers enable row level security;
alter table public.team_authorized_price_reviews enable row level security;
revoke all on public.team_authorized_tax_reviewers,public.team_authorized_price_reviews from public,anon,authenticated,service_role;
alter table public.team_accepted_booking_prices add column review_id uuid references public.team_authorized_price_reviews(id);
alter table public.team_accepted_booking_prices add column supersedes_id uuid references public.team_accepted_booking_prices(id);
alter table public.team_accepted_booking_prices add column agreement_reference text;
revoke execute on function public.accept_team_booking_price(uuid,uuid,text,text,timestamptz) from public,anon,authenticated,service_role;

create table public.team_statutory_booking_documents (
 id uuid primary key default gen_random_uuid(),
 query_id uuid not null references public.team_queries(id),
 kind text not null check(kind in ('gst_invoice','gst_credit_note','gst_debit_note','tcs_form_133','tcs_form_27d','tcs_challan')),
 revision_id uuid references public.team_accepted_booking_prices(id),
 original_document_id uuid references public.team_statutory_booking_documents(id),
 original_legacy_invoice_id uuid references public.team_client_tax_invoices(id),
 reference text not null check(length(btrim(reference)) between 1 and 160),
 issued_on date not null,
 evidence text not null check(length(btrim(evidence)) between 1 and 500),
 object_path text not null unique,
 detail jsonb not null,
 posted_by uuid not null references public.team_members(user_id),
 posted_at timestamptz not null default clock_timestamp(),
 unique(query_id,kind,reference)
);
create unique index team_statutory_one_gst_per_revision on public.team_statutory_booking_documents(revision_id)
 where kind in ('gst_invoice','gst_credit_note','gst_debit_note');
create unique index team_statutory_one_evidence_per_remittance on public.team_statutory_booking_documents ((detail->>'remittance_id'))
 where kind='tcs_challan';
create unique index team_gst_issuer_fiscal_serial on public.team_statutory_booking_documents
  ((detail->>'gstin'), (extract(year from issued_on)-(case when extract(month from issued_on)<4 then 1 else 0 end)), lower(reference))
  where kind in ('gst_invoice','gst_credit_note','gst_debit_note');
create unique index team_tcs_certificate_booking_period on public.team_statutory_booking_documents
  (query_id,(detail->>'financialYear'),(detail->>'quarter')) where kind in ('tcs_form_133','tcs_form_27d');
alter table public.team_statutory_booking_documents enable row level security;
revoke all on public.team_statutory_booking_documents from public,anon,authenticated;
grant select on public.team_statutory_booking_documents to authenticated;
create policy "Finance administrators read statutory documents" on public.team_statutory_booking_documents
 for select to authenticated using (public.is_team_admin());
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
 values ('team-statutory-documents','team-statutory-documents',false,10485760,array['application/pdf']);
create policy "Finance administrators stage statutory PDFs" on storage.objects for insert to authenticated
 with check(bucket_id='team-statutory-documents' and public.is_team_admin() and
   name ~ '^[0-9a-f-]{36}/[0-9a-f-]{36}\.pdf$');
create policy "Finance administrators read registered statutory PDFs" on storage.objects for select to authenticated
 using(bucket_id='team-statutory-documents' and public.is_team_admin() and exists(
  select 1 from public.team_statutory_booking_documents d where d.object_path=objects.name));
-- Legacy invoice documents remain readable. Statutory issuance now comes from
-- the business's authorized invoicing channel and is registered as evidence.
revoke execute on function public.generate_team_customer_tax_invoice(uuid,jsonb) from public,anon,authenticated,service_role;

create function public.team_gst_correction_pending(p_query uuid)
returns boolean language sql stable set search_path='' as $$
 select exists(
   select 1 from public.team_accepted_booking_prices a
   join public.team_accepted_booking_prices old on old.id=a.supersedes_id
   where a.query_id=p_query and
      ((a.price->>'gst')::numeric,(a.price->>'landBeforeTax')::numeric+(a.price->>'flightsBeforeTax')::numeric)
        is distinct from
      ((old.price->>'gst')::numeric,(old.price->>'landBeforeTax')::numeric+(old.price->>'flightsBeforeTax')::numeric)
      and (exists(select 1 from public.team_statutory_booking_documents d
                  join public.team_accepted_booking_prices issued on issued.id=d.revision_id
                  where d.query_id=p_query and d.kind='gst_invoice' and issued.revision<a.revision)
       or exists(select 1 from public.team_client_tax_invoices i where i.query_id=p_query and i.kind='customer'))
      and not exists(select 1 from public.team_statutory_booking_documents d
                     where d.revision_id=a.id and d.kind in ('gst_credit_note','gst_debit_note'))
 );
$$;

create function public.post_team_verified_booking_price(
 p_actor uuid,p_query uuid,p_quote uuid,p_option text,p_quote_revision timestamptz,p_trip text,
 p_action text,p_evidence text,p_prior uuid,p_tax_key text,p_price jsonb,p_financial jsonb
) returns uuid language plpgsql security definer set search_path='' as $$
declare
 q public.team_queries;
 v public.team_vendor_quotes;
 prior public.team_accepted_booking_prices;
 reviewed public.team_authorized_price_reviews;
 choice jsonb;
 result_id uuid;
 sales numeric;
 gst numeric;
 tcs numeric;
 payable numeric;
 admin_actor boolean;
begin
 perform public.lock_team_cash_posting();
 select * into q from public.team_queries where id=p_query for update;
 select exists(select 1 from public.team_members where user_id=p_actor and role='admin') into admin_actor;
 if q.id is null or q.is_test or not exists(select 1 from public.team_members where user_id=p_actor)
    or (not admin_actor and q.owner_id<>p_actor) then
   raise exception 'Booking access denied.' using errcode='42501';
 end if;
 if q.trip_type is distinct from p_trip or p_trip is null or p_action not in ('review','accept')
    or nullif(btrim(p_evidence),'') is null or length(p_evidence)>500 or p_tax_key is null then
   raise exception 'Complete the classification and evidence.' using errcode='22023';
 end if;
 select * into v from public.team_vendor_quotes where id=p_quote and query_id=p_query and selected
   and updated_at=p_quote_revision for share;
 if not found then raise exception 'The preferred quotation changed. Reload and retry.' using errcode='40001'; end if;
 select x into strict choice from jsonb_array_elements(v.options) x where x->>'id'=p_option;
 if p_action='review' then
   if not exists(select 1 from public.team_authorized_tax_reviewers where user_id=p_actor and active) then
     raise exception 'An authorized tax reviewer must record the CA review.' using errcode='42501';
   end if;
   if q.status not in ('Draft','Shared','Confirmed') then raise exception 'Booking is closed.' using errcode='22023'; end if;
   select id into result_id from public.team_authorized_price_reviews where query_id=p_query and quote_id=p_quote
    and option_id=p_option and trip_type=p_trip and tax_key=p_tax_key and quote_option=choice
    and travellers is not distinct from v.travellers and price=p_price and financial=p_financial
    and reviewer=p_actor and evidence=p_evidence order by reviewed_at desc limit 1;
   if found then return result_id; end if;
   insert into public.team_authorized_price_reviews(query_id,quote_id,option_id,trip_type,tax_key,quote_option,
       travellers,price,financial,reviewer,evidence)
     values(p_query,p_quote,p_option,p_trip,p_tax_key,choice,v.travellers,p_price,p_financial,p_actor,p_evidence)
     returning id into result_id;
   return result_id;
 end if;
 select * into prior from public.team_accepted_booking_prices where query_id=p_query order by revision desc limit 1;
 if prior.id is distinct from p_prior then
   if prior.supersedes_id is not distinct from p_prior and prior.accepted_by=p_actor and
     prior.quote_id=p_quote and prior.quote_revision=p_quote_revision and prior.agreement_reference=p_evidence
     and prior.option->>'id'=p_option and prior.price=p_price and prior.financial=p_financial then
     return prior.id;
   end if;
   raise exception 'Accepted revision changed. Reload and retry.' using errcode='40001';
 end if;
 if (prior.id is null and (q.status not in ('Draft','Shared') or
      exists(select 1 from public.team_booking_finance where query_id=p_query)))
   or (prior.id is not null and (not admin_actor or q.status<>'Confirmed')) then
   raise exception 'An administrator must amend a confirmed booking with an accepted revision.' using errcode='42501';
 end if;
 if public.team_gst_correction_pending(p_query) then
   raise exception 'Register the outstanding invoice correction before another amendment.' using errcode='22023';
 end if;
 select r.* into reviewed from public.team_authorized_price_reviews r
 join public.team_authorized_tax_reviewers reviewer on reviewer.user_id=r.reviewer and reviewer.active
 where r.query_id=p_query and r.quote_id=p_quote and r.option_id=p_option and r.trip_type=p_trip
   and r.tax_key=p_tax_key and r.quote_option=choice and r.travellers is not distinct from v.travellers
   and r.price=p_price and r.financial=p_financial order by r.reviewed_at desc limit 1;
 if not found then
   raise exception 'An authorized CA review is required for these exact pricing inputs.' using errcode='22023';
 end if;
 sales := round((p_price->>'landBeforeTax')::numeric+(p_price->>'flightsBeforeTax')::numeric,2);
 gst := (p_price->>'gst')::numeric; tcs := (p_price->>'tcs')::numeric;
 payable := round((p_price->>'totalWithFlights')::numeric,2);
 if payable is null or gst is null or tcs is null or sales is null or
    sales+gst+tcs<>payable or payable<=0 or gst<0 or tcs<0 or (p_trip='domestic' and tcs<>0) then
   raise exception 'Reviewed totals do not reconcile.' using errcode='22023';
 end if;
 if prior.id is not null and prior.price=p_price and prior.financial=p_financial then
   raise exception 'There is no price or financial change to accept.' using errcode='22023';
 end if;
 if prior.id is not null and exists(select 1 from public.team_active_posted_finance_events
    where query_id=p_query and ((kind='gst_assessment' and gst<>(prior.price->>'gst')::numeric)
                             or (kind='tcs_assessment' and tcs<>(prior.price->>'tcs')::numeric))) then
   raise exception 'Reconcile the independent tax assessment before changing the accepted tax amount.' using errcode='22023';
 end if;
 insert into public.team_accepted_booking_prices(query_id,quote_id,revision,trip_type,accepted_by,quote_revision,
   option,price,financial,review_id,supersedes_id,agreement_reference)
 values(p_query,p_quote,coalesce(prior.revision,0)+1,p_trip,p_actor,p_quote_revision,
   jsonb_build_object('id',choice->'id','name',choice->'name','hotels',coalesce(choice->'hotels','[]'::jsonb)),
   p_price,p_financial,reviewed.id,prior.id,p_evidence) returning id into result_id;
 if prior.id is null then
   update public.team_queries set status='Confirmed',updated_at=clock_timestamp() where id=p_query;
   insert into public.team_booking_finance(query_id,booking_date,booked_by,sales_before_tax,customer_payable,
     vendor_payable,gst_amount,tcs_amount)
   values(p_query,(now() at time zone 'Asia/Kolkata')::date,p_actor,sales,payable,
     (p_financial->>'supplierPayable')::numeric/100,gst,tcs);
 end if;
 perform public.assert_team_posted_finance(p_query);
 return result_id;
end;
$$;
revoke all on function public.post_team_verified_booking_price(uuid,uuid,uuid,text,timestamptz,text,text,text,uuid,text,jsonb,jsonb)
 from public,anon,authenticated;
grant execute on function public.post_team_verified_booking_price(uuid,uuid,uuid,text,timestamptz,text,text,text,uuid,text,jsonb,jsonb) to service_role;

-- Bind profit approval to the accepted revision and any statutory correction.
alter function public.team_profit_review_ledger(uuid,jsonb) rename to team_prior_profit_review_ledger;
create function public.team_profit_review_ledger(p_query uuid,ledger jsonb)
returns jsonb language sql stable strict set search_path='' as $$
 select public.team_prior_profit_review_ledger(p_query,ledger)||jsonb_build_object(
   'accepted_revision_id',(select id from public.team_accepted_booking_prices where query_id=p_query order by revision desc limit 1),
   'gst_correction_pending',public.team_gst_correction_pending(p_query));
$$;
alter function public.team_calculate_profit_candidate(jsonb,numeric) rename to team_prior_profit_candidate;
create function public.team_calculate_profit_candidate(ledger jsonb,reserves numeric)
returns numeric language sql immutable set search_path='' as $$
 select case when coalesce((ledger->>'gst_correction_pending')::boolean,false) is false
   then public.team_prior_profit_candidate(ledger,reserves) end;
$$;
revoke all on function public.team_profit_review_ledger(uuid,jsonb),public.team_gst_correction_pending(uuid),
 public.team_calculate_profit_candidate(jsonb,numeric) from public,anon,authenticated,service_role;

create function public.register_team_statutory_document(
 p_query uuid,p_kind text,p_reference text,p_issued_on date,p_evidence text,p_path text,p_detail jsonb
) returns uuid language plpgsql security definer set search_path='' as $$
declare
 a public.team_accepted_booking_prices;
 previous_price public.team_accepted_booking_prices;
 original uuid;
 old_invoice uuid;
 result_id uuid;
 base_change numeric;
 gst_change numeric;
 assessed numeric;
 posted numeric;
 expected_kind text;
 financial_year integer;
 quarter integer;
 ledger jsonb;
begin
 perform public.require_team_finance_admin();
 perform public.lock_team_cash_posting();
 if p_query is null or p_kind is null or p_reference is null or p_issued_on is null
   or not isfinite(p_issued_on) or p_issued_on>(now() at time zone 'Asia/Kolkata')::date
   or nullif(btrim(p_evidence),'') is null or jsonb_typeof(p_detail) is distinct from 'object'
   or pg_column_size(p_detail)>12000 or p_path is null or
   p_path !~ ('^'||p_query::text||'/[0-9a-f-]{36}\.pdf$') or
   not exists(select 1 from storage.objects where bucket_id='team-statutory-documents' and name=p_path)
   or not exists(select 1 from public.team_queries where id=p_query and not is_test and status in ('Confirmed','Cancelled')) then
   raise exception 'Select a booking and upload the official PDF and verification evidence.' using errcode='22023';
 end if;
 select id into result_id from public.team_statutory_booking_documents
  where object_path=p_path and query_id=p_query and kind=p_kind and reference=btrim(p_reference)
    and issued_on=p_issued_on and evidence=btrim(p_evidence) and detail=p_detail;
 if found then return result_id; end if;
 ledger := public.team_posted_finance_state(p_query);
 if p_kind in ('gst_invoice','gst_credit_note','gst_debit_note') then
   select * into a from public.team_accepted_booking_prices where query_id=p_query order by revision desc limit 1;
   if a.id is null or p_detail->>'revisionId' is distinct from a.id::text then
     raise exception 'The current verified accepted revision is required.' using errcode='22023';
   end if;
   if btrim(p_reference) !~ '^[A-Za-z0-9/-]{1,16}$' or coalesce(p_detail->>'gstin','') !~ '^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][A-Z0-9]Z[A-Z0-9]$'
     or nullif(btrim(p_detail->>'placeOfSupply'),'') is null or p_detail->>'particularsVerified' is distinct from 'true'
     or coalesce(p_detail->>'eInvoice','') not in ('required','not_required') or
     (p_detail->>'eInvoice'='required' and coalesce(p_detail->>'irn','') !~ '^[a-fA-F0-9]{64}$') then
     raise exception 'Verify the GST document particulars and provide the IRN where applicable.' using errcode='22023';
   end if;
   if coalesce(p_detail->>'taxable','') !~ '^[0-9]{1,12}(\.[0-9]{1,2})?$' or
      coalesce(p_detail->>'gst','') !~ '^[0-9]{1,12}(\.[0-9]{1,2})?$' then
     raise exception 'Enter the taxable value and GST shown on the official PDF.' using errcode='22023';
   end if;
   select id into original from public.team_statutory_booking_documents where query_id=p_query and kind='gst_invoice';
   select id into old_invoice from public.team_client_tax_invoices where query_id=p_query and kind='customer';
   base_change := (a.price->>'landBeforeTax')::numeric+(a.price->>'flightsBeforeTax')::numeric;
   gst_change := (a.price->>'gst')::numeric;
   if p_kind='gst_invoice' then
     if original is not null or old_invoice is not null then raise exception 'Register a credit or debit note against the original invoice.' using errcode='22023'; end if;
   else
     if (original is null and old_invoice is null) or a.supersedes_id is null or not public.team_gst_correction_pending(p_query) then
       raise exception 'An issued invoice and a pending accepted-price correction are required.' using errcode='22023';
     end if;
     select * into previous_price from public.team_accepted_booking_prices where id=a.supersedes_id;
     base_change := base_change-(previous_price.price->>'landBeforeTax')::numeric-(previous_price.price->>'flightsBeforeTax')::numeric;
     gst_change := gst_change-(previous_price.price->>'gst')::numeric;
     expected_kind := case when base_change>=0 and gst_change>=0 then 'gst_debit_note'
                           when base_change<=0 and gst_change<=0 then 'gst_credit_note' end;
     if expected_kind is distinct from p_kind then
       raise exception 'This correction direction requires a separately reviewed workflow.' using errcode='22023';
     end if;
   end if;
   if abs(base_change)<>(p_detail->>'taxable')::numeric or abs(gst_change)<>(p_detail->>'gst')::numeric then
     raise exception 'The official document does not reconcile with the accepted price or amendment.' using errcode='22023';
   end if;
 elsif p_kind in ('tcs_form_133','tcs_form_27d','tcs_challan') then
   if coalesce(p_detail->>'amount','') !~ '^[0-9]{1,12}(\.[0-9]{1,2})?$' or (p_detail->>'amount')::numeric<=0 then
     raise exception 'Enter the TCS amount shown on the official evidence.' using errcode='22023';
   end if;
   if p_kind='tcs_challan' then
     select amount into posted from public.team_active_posted_finance_events e where e.query_id=p_query and e.kind='tcs_remittance'
       and e.id::text=p_detail->>'remittance_id';
     if posted is distinct from (p_detail->>'amount')::numeric then
       raise exception 'Select a matching posted TCS remittance.' using errcode='22023';
     end if;
   else
     if coalesce(p_detail->>'financialYear','') !~ '^[0-9]{4}$' or coalesce(p_detail->>'quarter','') !~ '^[1-4]$'
        or nullif(btrim(p_detail->>'statementReference'),'') is null or p_detail->>'officialVerified' is distinct from 'true' then
       raise exception 'Verify the original TRACES PDF, period and processed statement reference.' using errcode='22023';
     end if;
     financial_year := (p_detail->>'financialYear')::integer;
     quarter := (p_detail->>'quarter')::integer;
     if financial_year not between 2007 and 2099 or (financial_year>=2026)<>(p_kind='tcs_form_133') or
       p_issued_on<make_date(financial_year,4,1)+make_interval(months=>quarter*3) then
       raise exception 'The certificate form or issue date does not match the selected tax period.' using errcode='22023';
     end if;
     assessed := (ledger->>'tcs_assessed')::numeric;
     if assessed is null or (p_detail->>'amount')::numeric>least(assessed,(ledger->>'tcs_remitted')::numeric) then
       raise exception 'Certificate exceeds the recorded assessed or remitted TCS for this booking.' using errcode='22023';
     end if;
   end if;
 else raise exception 'Select a supported statutory document.' using errcode='22023';
 end if;
 insert into public.team_statutory_booking_documents(query_id,kind,revision_id,original_document_id,original_legacy_invoice_id,
   reference,issued_on,evidence,object_path,detail,posted_by)
 values(p_query,p_kind,a.id,original,old_invoice,btrim(p_reference),p_issued_on,btrim(p_evidence),p_path,p_detail,auth.uid())
 returning id into result_id;
 return result_id;
end;
$$;
revoke all on function public.register_team_statutory_document(uuid,text,text,date,text,text,jsonb) from public,anon,authenticated;
grant execute on function public.register_team_statutory_document(uuid,text,text,date,text,text,jsonb) to authenticated;

create function public.get_team_statutory_register(p_query uuid)
returns jsonb language plpgsql stable security definer set search_path='' as $$
begin
 perform public.require_team_finance_admin();
 return jsonb_build_object(
  'revision',(select to_jsonb(a) from (select id,revision from public.team_accepted_booking_prices
    where query_id=p_query order by revision desc limit 1) a),
  'gstCorrectionPending',public.team_gst_correction_pending(p_query),
  'remittances',coalesce((select jsonb_agg(jsonb_build_object('id',e.id,'reference',e.reference,'amount',e.amount)
    order by e.event_date,e.id) from public.team_active_posted_finance_events e where e.query_id=p_query and e.kind='tcs_remittance'),'[]'::jsonb),
  'documents',coalesce((select jsonb_agg(jsonb_build_object('id',d.id,'kind',d.kind,'reference',d.reference,
     'issued_on',d.issued_on,'path',d.object_path,'active',case when d.kind='tcs_challan' then exists(
       select 1 from public.team_active_posted_finance_events e where e.id::text=d.detail->>'remittance_id'
     ) else true end) order by d.issued_on,d.id)
    from public.team_statutory_booking_documents d where d.query_id=p_query),'[]'::jsonb)
 );
end;
$$;
revoke all on function public.get_team_statutory_register(uuid) from public,anon,authenticated;
grant execute on function public.get_team_statutory_register(uuid) to authenticated;

notify pgrst,'reload schema';
commit;
