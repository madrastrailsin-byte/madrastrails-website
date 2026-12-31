-- Apply after verified ciphertext backfill, in the same locked transaction.
create function mt_security.customer_envelope(v text) returns boolean
language sql immutable strict set search_path='' as $$
 select v ~ '^v1\.[A-Za-z0-9_-]{1,64}\.[A-Za-z0-9_-]{16}\.[A-Za-z0-9_-]*\.[A-Za-z0-9_-]{22}$'
$$;
-- Format constraints catch accidental plaintext; only the server has write access.
do $$
declare t text; f text; fields text[];
begin
 for t,fields in select * from (values
  ('team_queries',array['phone','email']),
  ('team_customer_billing_details',array['billing_address','gstin','place_of_supply','address_line_1','address_line_2','city','state','postal_code','country']),
  ('team_query_travel_details',array['departure_state','departure_city','special_requirements'])) as a(t,fields)
 loop
  foreach f in array fields loop
   execute format('alter table public.%I add constraint %I check (mt_security.customer_envelope(%I))',t,'phase4_'||f,f);
  end loop;
 end loop;
end $$;
-- No direct browser insert or contact column access. Preserve status/assignment operations.
revoke select,insert,update on public.team_queries from public,anon,authenticated;
-- Also remove any explicit historical column grants on protected fields.
revoke select(phone,email),insert(phone,email),update(phone,email) on public.team_queries from public,anon,authenticated;
grant select(id,reference,owner_id,customer_name,destination,travel_date,adults,children,infants,seniors,child_ages,number_of_days,hotel_category,status,trip_type,trip_completed_on,created_at,updated_at,is_test,legacy_reference) on public.team_queries to authenticated;
grant update(status,owner_id,trip_completed_on,updated_at) on public.team_queries to authenticated;
do $$ begin
 if exists(select from information_schema.columns where table_schema='public' and table_name='team_queries' and column_name='followup_pending') then
  grant select(followup_pending),update(followup_pending) on public.team_queries to authenticated;
 end if;
end $$;
revoke all on public.team_customer_billing_details,public.team_query_travel_details from public,anon,authenticated;
-- Table REVOKE does not remove independent column-level grants.
do $$ declare r record; begin
 for r in select table_name,column_name,privilege_type,grantee from information_schema.column_privileges
 where table_schema='public' and table_name in ('team_customer_billing_details','team_query_travel_details') and grantee in ('PUBLIC','anon','authenticated')
 loop execute format('revoke %s(%I) on public.%I from %s',r.privilege_type,r.column_name,r.table_name,case when r.grantee='PUBLIC' then 'PUBLIC' else quote_ident(r.grantee) end); end loop;
 for r in select column_name,privilege_type,grantee from information_schema.column_privileges where table_schema='public' and table_name='team_queries' and grantee in ('PUBLIC','anon','authenticated') and privilege_type='INSERT'
 loop execute format('revoke insert(%I) on public.team_queries from %s',r.column_name,case when r.grantee='PUBLIC' then 'PUBLIC' else quote_ident(r.grantee) end); end loop;
end $$;

create function mt_security.customer_actor(p_actor uuid,p_session uuid) returns text
language plpgsql security definer set search_path='' as $$
declare r text;
begin
 if p_actor is null or p_session is null then raise exception 'Access denied' using errcode='42501'; end if;
 perform 1 from mt_security.sessions where uid=p_actor and sid=p_session for share;
 if not found or not mt_security.live(p_actor,p_session,false) then
  raise exception 'Access denied' using errcode='42501'; end if;
 select role into r from public.team_members where user_id=p_actor and (username,role) in (('admin','admin'),('sree','staff'),('subi','staff'));
 if r is null then raise exception 'Access denied' using errcode='42501'; end if;
 return r;
end $$;
create function mt_security.customer_scope(p_actor uuid,p_session uuid,p_query uuid,p_admin boolean default false) returns text
language plpgsql security definer set search_path='' as $$
declare r text; who uuid;
begin
 r:=mt_security.customer_actor(p_actor,p_session);
 select owner_id into who from public.team_queries where id=p_query for share;
 if who is null or (r<>'admin' and (p_admin or who<>p_actor)) then raise exception 'Access denied' using errcode='42501'; end if;
 return r;
end $$;
create function public.mt_customer_contact(p_actor uuid,p_session uuid,p_query uuid) returns jsonb
language plpgsql security definer set search_path='' as $$
begin
 perform mt_security.customer_scope(p_actor,p_session,p_query);
 return (select jsonb_build_object('phone',phone,'email',email) from public.team_queries where id=p_query);
end $$;
create function public.mt_customer_save(p_actor uuid,p_session uuid,p_query uuid,p_create boolean,p_details jsonb) returns jsonb
language plpgsql security definer set search_path='' as $$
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
 perform set_config('request.jwt.claims',(select jsonb_build_object('sub',p_actor,'role','authenticated','session_id',p_session,'aal',a.aal::text,'exp',floor(extract(epoch from least(coalesce(a.not_after,a.created_at+interval '8 hours'),a.created_at+interval '8 hours'))),'amr',jsonb_build_array(jsonb_build_object('method','totp','timestamp',floor(extract(epoch from am.updated_at)))))::text from auth.sessions a join auth.mfa_amr_claims am on am.session_id=a.id and am.authentication_method='totp' where a.id=p_session and a.user_id=p_actor order by am.updated_at desc limit 1),true);
 select * into q from jsonb_populate_record(null::public.team_queries,p_details);
 if q.phone is null or not mt_security.customer_envelope(q.phone) or (q.email is not null and not mt_security.customer_envelope(q.email)) then raise exception 'Protected contact required'; end if;
 if p_create then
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
 -- Restore the caller's context on success; exception subtransaction restores it on error.
 perform set_config('request.jwt.claims',coalesce(prior_claims,''),true);
 perform set_config('request.jwt.claim.sub',coalesce(prior_sub,''),true);
 return jsonb_build_object('id',saved.id,'reference',saved.reference);
exception when others then
 raise;
end $$;
create table mt_security.customer_search_limits(uid uuid primary key references public.team_members(user_id),bucket bigint not null, requests integer not null);
create function public.mt_customer_search_rows(p_actor uuid,p_session uuid) returns jsonb
language plpgsql security definer set search_path='' as $$
declare r text; n integer; b bigint:=floor(extract(epoch from clock_timestamp())/60); result jsonb;
begin
 r:=mt_security.customer_actor(p_actor,p_session);
 insert into mt_security.customer_search_limits values(p_actor,b,1)
 on conflict(uid) do update set requests=case when mt_security.customer_search_limits.bucket=excluded.bucket then mt_security.customer_search_limits.requests+1 else 1 end,bucket=excluded.bucket returning requests into n;
 if n>30 then raise exception 'Search rate limited' using errcode='54000'; end if;
 select coalesce(jsonb_agg(x),'[]'::jsonb) into result from (select id,phone from public.team_queries where r='admin' or owner_id=p_actor order by id limit 5001) x;
 if jsonb_array_length(result)>5000 then raise exception 'Search capacity exceeded' using errcode='54000'; end if;
 return result;
end $$;
create function public.mt_customer_billing_read(p_actor uuid,p_session uuid,p_query uuid,p_invoice boolean) returns jsonb
language plpgsql security definer set search_path='' as $$
declare b jsonb; t jsonb;
begin
 if p_invoice is null then raise exception 'Invalid request'; end if;
 perform mt_security.customer_scope(p_actor,p_session,p_query,p_invoice);
 if p_invoice then
  select jsonb_build_object('billing_address',billing_address,'gstin',gstin,'place_of_supply',place_of_supply) into b from public.team_customer_billing_details where query_id=p_query;
 else
  select jsonb_build_object('billing_address',billing_address,'address_line_1',address_line_1,'address_line_2',address_line_2,'city',city,'state',state,'postal_code',postal_code,'country',country) into b from public.team_customer_billing_details where query_id=p_query;
  select jsonb_build_object('departure_state',departure_state,'departure_city',departure_city,'special_requirements',special_requirements) into t from public.team_query_travel_details where query_id=p_query;
 end if;
 return jsonb_build_object('billing',b,'travel',t);
end $$;
create function public.mt_customer_billing_write(p_actor uuid,p_session uuid,p_query uuid,p_mode text,p_data jsonb) returns boolean
language plpgsql security definer set search_path='' as $$
declare b public.team_customer_billing_details%rowtype; t public.team_query_travel_details%rowtype; r text;
begin
 if p_mode is null or p_mode not in ('invoice','address','travel') or p_data is null then raise exception 'Invalid request'; end if;
 r:=mt_security.customer_scope(p_actor,p_session,p_query,p_mode='invoice');
 if p_mode='address' and r<>'admin' and not exists(select from public.team_queries where id=p_query and status in ('Draft','Shared')) then raise exception 'Administrator required for existing booking billing' using errcode='42501'; end if;
 if p_mode='travel' then
  select * into t from jsonb_populate_record(null::public.team_query_travel_details,p_data);
  insert into public.team_query_travel_details(query_id,departure_state,departure_city,special_requirements,updated_at)
  values(p_query,t.departure_state,t.departure_city,t.special_requirements,clock_timestamp())
  on conflict(query_id) do update set departure_state=excluded.departure_state,departure_city=excluded.departure_city,special_requirements=excluded.special_requirements,updated_at=excluded.updated_at;
 else
  if exists(select from public.team_queries where id=p_query and is_test) then raise exception 'Billing not available for test records' using errcode='42501'; end if;
  select * into b from jsonb_populate_record(null::public.team_customer_billing_details,p_data);
  if b.billing_address is null or b.place_of_supply is null then raise exception 'Billing fields required'; end if;
  if p_mode='invoice' then
   insert into public.team_customer_billing_details(query_id,billing_address,gstin,place_of_supply,updated_at)
   values(p_query,b.billing_address,b.gstin,b.place_of_supply,clock_timestamp())
   on conflict(query_id) do update set billing_address=excluded.billing_address,gstin=excluded.gstin,place_of_supply=excluded.place_of_supply,updated_at=excluded.updated_at;
  else
   insert into public.team_customer_billing_details(query_id,billing_address,address_line_1,address_line_2,city,state,postal_code,country,place_of_supply,updated_at)
   values(p_query,b.billing_address,b.address_line_1,b.address_line_2,b.city,b.state,b.postal_code,b.country,b.place_of_supply,clock_timestamp())
   on conflict(query_id) do update set billing_address=excluded.billing_address,address_line_1=excluded.address_line_1,address_line_2=excluded.address_line_2,city=excluded.city,state=excluded.state,postal_code=excluded.postal_code,country=excluded.country,updated_at=excluded.updated_at;
  end if;
 end if;
 return true;
end $$;
revoke all on mt_security.customer_search_limits from public,anon,authenticated,service_role;
revoke all on function mt_security.customer_actor(uuid,uuid),mt_security.customer_scope(uuid,uuid,uuid,boolean) from public,anon,authenticated,service_role;
-- CHECK constraints must be evaluable during permitted ordinary updates; no access to key material.
revoke all on function mt_security.customer_envelope(text) from public,anon;
grant execute on function mt_security.customer_envelope(text) to authenticated,service_role;
revoke all on function public.mt_customer_contact(uuid,uuid,uuid),public.mt_customer_save(uuid,uuid,uuid,boolean,jsonb),public.mt_customer_search_rows(uuid,uuid),public.mt_customer_billing_read(uuid,uuid,uuid,boolean),public.mt_customer_billing_write(uuid,uuid,uuid,text,jsonb) from public,anon,authenticated;
grant execute on function public.mt_customer_contact(uuid,uuid,uuid),public.mt_customer_save(uuid,uuid,uuid,boolean,jsonb),public.mt_customer_search_rows(uuid,uuid),public.mt_customer_billing_read(uuid,uuid,uuid,boolean),public.mt_customer_billing_write(uuid,uuid,uuid,text,jsonb) to service_role;
