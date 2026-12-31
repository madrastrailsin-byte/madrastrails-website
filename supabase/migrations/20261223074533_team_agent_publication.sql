begin;

create or replace function public.guard_team_verified_draft_publication()
returns trigger
language plpgsql security definer
set search_path = ''
as $$
declare
  q public.team_queries;
  v public.team_vendor_quotes;
  actual jsonb;
  saved jsonb;
  i integer;
  k text;
begin
  if not new.is_published or exists (
    select 1 from public.team_accepted_booking_prices
    where query_id = new.query_id
  ) then return new; end if;

  select * into q from public.team_queries
    where id = new.query_id for share;

  select * into v from public.team_vendor_quotes
    where id = new.quote_id
    and query_id = q.id and selected for share;

  if v.id is null or q.trip_type is null
    or jsonb_typeof(new.payload->'options') is distinct from 'array'
    or jsonb_typeof(v.itinerary #> '{prices,options}') is distinct from 'array'
    or v.itinerary #>> '{prices,tripType}' is distinct from q.trip_type
    or nullif(v.itinerary #>> '{prices,savedAt}', '') is null
    or jsonb_array_length(v.options) = 0
    or jsonb_array_length(new.payload->'options') <> jsonb_array_length(v.options)
    or jsonb_array_length(v.itinerary #> '{prices,options}') <> jsonb_array_length(v.options)
  then
    raise exception 'Save valid pricing for the selected quotation before publishing.';
  end if;

  for i in 0..jsonb_array_length(v.options)-1 loop
    actual := new.payload->'options'->i->'prices';

    select p into saved
    from jsonb_array_elements(v.itinerary #> '{prices,options}') p
    where p->>'optionId' = v.options->i->>'id';

    if saved is null or actual is null then
      raise exception 'Saved customer pricing is incomplete.';
    end if;

    foreach k in array array[
      'landBeforeTax','flightsBeforeTax',
      'totalWithFlights','totalWithoutFlights',
      'gst','tcs','gstRate','tcsRate',
      'financialCalculationVersion','packageLines','perPerson'
    ] loop
      if actual->k is distinct from saved->k then
        raise exception 'Published prices must match saved customer pricing.';
      end if;
    end loop;

    if coalesce((actual->>'discountInr')::numeric,0)
       <> coalesce((saved->>'discountInr')::numeric,0)
    then
      raise exception 'Published discount must match saved pricing.';
    end if;

  end loop;

  return new;
end;
$$;

revoke all on function
public.guard_team_verified_draft_publication()
from public, anon, authenticated, service_role;

commit;
