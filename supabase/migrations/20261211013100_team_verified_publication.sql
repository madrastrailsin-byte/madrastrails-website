begin;

create function public.guard_team_verified_draft_publication()
returns trigger language plpgsql security definer set search_path='' as $$
declare
 q public.team_queries;
 v public.team_vendor_quotes;
 actual jsonb;
 reviewed jsonb;
 i integer;
 k text;
begin
 if not new.is_published or exists(select 1 from public.team_accepted_booking_prices where query_id=new.query_id)
 then return new; end if;
 select * into q from public.team_queries where id=new.query_id for share;
 select * into v from public.team_vendor_quotes where id=new.quote_id and query_id=q.id and selected for share;
 if v.id is null or jsonb_typeof(new.payload->'options') is distinct from 'array' or
   jsonb_array_length(new.payload->'options')<>jsonb_array_length(v.options) then
   raise exception 'Publish the reviewed options from the preferred quotation.' using errcode='22023';
 end if;
 for i in 0..jsonb_array_length(v.options)-1 loop
   actual := new.payload->'options'->i->'prices';
   select r.price into reviewed from public.team_authorized_price_reviews r
    join public.team_authorized_tax_reviewers reviewer on reviewer.user_id=r.reviewer and reviewer.active
    where r.query_id=q.id and r.quote_id=v.id and r.option_id=v.options->i->>'id'
      and r.trip_type=q.trip_type and r.quote_option=v.options->i
      and r.travellers is not distinct from v.travellers order by r.reviewed_at desc limit 1;
   if reviewed is null or actual is null then
     raise exception 'An authorized CA review is required before customer publication.' using errcode='22023';
   end if;
   foreach k in array array['landBeforeTax','flightsBeforeTax','totalWithFlights','totalWithoutFlights','gst','tcs',
     'gstRate','tcsRate','financialCalculationVersion','showCustomerTaxes','discountInr','packageLines','perPerson']
   loop
     if actual->k is distinct from reviewed->k then
       raise exception 'Published prices must match the independently reviewed customer price.' using errcode='22023';
     end if;
   end loop;
 end loop;
 return new;
end;
$$;
create trigger guard_team_verified_draft_publication before insert or update of payload,quote_id,is_published
 on public.team_shared_itineraries for each row execute function public.guard_team_verified_draft_publication();
revoke all on function public.guard_team_verified_draft_publication() from public,anon,authenticated,service_role;
commit;
