begin;

-- Confirmed bookings publish from their immutable accepted revision, even
-- when the editable itinerary draft has no saved pricing snapshot.
create or replace function public.require_current_trip_type_for_publication()
returns trigger language plpgsql set search_path='' as $$
declare
 query_trip_type text;
 pricing_trip_type text;
 accepted_quote uuid;
begin
 if not new.is_published then return new; end if;
 select q.trip_type into query_trip_type from public.team_queries q
   where q.id=new.query_id for no key update;
 select a.trip_type,a.quote_id into pricing_trip_type,accepted_quote
   from public.team_accepted_booking_prices a where a.query_id=new.query_id order by a.revision desc limit 1;
 if accepted_quote is not null then
   if accepted_quote<>new.quote_id then
     raise exception 'Publish the quotation attached to the accepted booking.' using errcode='22023';
   end if;
 else
   select v.itinerary #>> '{prices,tripType}' into pricing_trip_type
     from public.team_vendor_quotes v where v.id=new.quote_id and v.query_id=new.query_id;
 end if;
 if query_trip_type is null or pricing_trip_type is distinct from query_trip_type then
   raise exception 'Save prices for the current Trip Type before publishing.' using errcode='22023';
 end if;
 if query_trip_type='domestic' and jsonb_path_exists(new.payload,'$.options[*].prices.tcs ? (@ > 0)') then
   raise exception 'Domestic itinerary prices cannot include overseas tour TCS.' using errcode='22023';
 end if;
 return new;
end;
$$;
commit;
