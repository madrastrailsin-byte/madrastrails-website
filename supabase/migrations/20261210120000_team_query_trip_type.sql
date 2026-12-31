begin;

alter table public.team_queries add column trip_type text
  constraint team_queries_valid_trip_type check (trip_type in ('domestic', 'international'));

-- Existing rows stay unclassified until staff select a trip type.
create function public.require_new_team_query_trip_type()
returns trigger language plpgsql set search_path = '' as $$
begin
  if new.trip_type is null then
    raise exception 'Select a trip type.' using errcode = '23502';
  end if;
  return new;
end;
$$;

create trigger require_new_team_query_trip_type
before insert or update of trip_type on public.team_queries
for each row execute function public.require_new_team_query_trip_type();

-- Publication takes the query lock before writing the customer-facing snapshot.
-- Keep travel classification and the saved quote revision aligned at that boundary.
create function public.require_current_trip_type_for_publication()
returns trigger language plpgsql set search_path = '' as $$
declare
  query_trip_type text;
  pricing_trip_type text;
begin
  if not new.is_published then
    return new;
  end if;

  select q.trip_type into query_trip_type
    from public.team_queries q where q.id = new.query_id for no key update;
  select v.itinerary #>> '{prices,tripType}' into pricing_trip_type
    from public.team_vendor_quotes v where v.id = new.quote_id and v.query_id = new.query_id;

  if query_trip_type is null or pricing_trip_type is distinct from query_trip_type then
    raise exception 'Save prices for the current Trip Type before publishing.' using errcode = '22023';
  end if;
  if query_trip_type = 'domestic' and jsonb_path_exists(new.payload, '$.options[*].prices.tcs ? (@ > 0)') then
    raise exception 'Domestic itinerary prices cannot include overseas tour TCS.' using errcode = '22023';
  end if;
  return new;
end;
$$;

create trigger require_current_trip_type_for_publication
before insert or update of payload, quote_id on public.team_shared_itineraries
for each row execute function public.require_current_trip_type_for_publication();

commit;
