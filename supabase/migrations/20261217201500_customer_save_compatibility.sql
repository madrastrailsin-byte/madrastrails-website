BEGIN;
CREATE OR REPLACE FUNCTION public.mt_customer_save(p_actor uuid, p_session uuid, p_query uuid, p_create boolean, p_details jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare r text; q public.team_queries%rowtype; saved public.team_queries%rowtype;
 prior_claims text:=current_setting('request.jwt.claims',true);
 prior_sub text:=current_setting('request.jwt.claim.sub',true);
begin
 r:=mt_security.customer_actor(p_actor,p_session);
 if p_query is null or p_create is null or p_details is null then raise exception 'Invalid request'; end if;
 -- Supply the already verified actor to existing ownership/reference triggers. No
 -- elevated MFA or role is fabricated; the actual session was checked above.
 perform set_config('request.jwt.claim.sub',p_actor::text,true);
 -- Reconstruct claims from the validated server-side Auth session only.
 perform set_config('request.jwt.claims',(select jsonb_build_object('sub',p_actor,'role','authenticated','session_id',p_session,'aal',a.aal::text,'exp',floor(extract(epoch from least(coalesce(a.not_after,a.created_at+interval '8 hours'),a.created_at+interval '8 hours'))),'amr',jsonb_build_array(jsonb_build_object('method','password','timestamp',floor(extract(epoch from am.updated_at)))))::text from auth.sessions a join auth.mfa_amr_claims am on am.session_id=a.id and am.authentication_method='password' where a.id=p_session and a.user_id=p_actor order by am.updated_at desc limit 1),true);
 select * into q from jsonb_populate_record(null::public.team_queries,p_details);
 if q.phone is null or not mt_security.customer_envelope(q.phone) or (q.email is not null and not mt_security.customer_envelope(q.email)) then raise exception 'Protected contact required'; end if;
 if p_create then
       perform pg_advisory_xact_lock(hashtextextended(p_query::text,0));

       select * into saved
       from public.team_queries
       where id=p_query;

       if found then
         if saved.owner_id is distinct from p_actor then
           raise exception 'Access denied' using errcode='42501';
         end if;

         perform set_config('request.jwt.claims',coalesce(prior_claims,''),true);
         perform set_config('request.jwt.claim.sub',coalesce(prior_sub,''),true);

         return jsonb_build_object(
           'id',saved.id,
           'reference',saved.reference
         );
       end if;
  insert into public.team_queries(id,owner_id,customer_name,phone,email,destination,travel_date,adults,children,infants,seniors,child_ages,number_of_days,hotel_category,trip_type)
  values(p_query,p_actor,q.customer_name,q.phone,q.email,q.destination,q.travel_date,q.adults,q.children,q.infants,q.seniors,q.child_ages,q.number_of_days,q.hotel_category,q.trip_type) returning * into saved;
 else
  -- Row lock prevents reassignment between authorization and mutation.
  perform 1 from public.team_queries where id=p_query and (r='admin' or owner_id=p_actor) for update;
  if not found then raise exception 'Access denied' using errcode='42501'; end if;
  update public.team_queries set customer_name=q.customer_name,phone=q.phone,email=q.email,destination=q.destination,travel_date=q.travel_date,
   adults=q.adults,children=q.children,infants=q.infants,seniors=q.seniors,child_ages=q.child_ages,number_of_days=q.number_of_days,hotel_category=q.hotel_category,trip_type=q.trip_type,updated_at=clock_timestamp()
   where id=p_query returning * into saved;
 end if;
 perform mt_security.privacy_event(p_actor,p_query,null,case when p_create then 'customer.create' else 'customer.update' end);
 -- Restore the caller's context on success; exception subtransaction restores it on error.
 perform set_config('request.jwt.claims',coalesce(prior_claims,''),true);
 perform set_config('request.jwt.claim.sub',coalesce(prior_sub,''),true);
 return jsonb_build_object('id',saved.id,'reference',saved.reference);
exception when others then
 raise;
end $function$
;
REVOKE ALL ON FUNCTION public.mt_customer_save(uuid,uuid,uuid,boolean,jsonb) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.mt_customer_save(uuid,uuid,uuid,boolean,jsonb) TO service_role;
NOTIFY pgrst, 'reload schema';
COMMIT;
