-- Disposable local rehearsal only. Apply after A and B.
BEGIN;
CREATE TABLE mt_security.privacy_events (
 id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
 actor uuid, query_id uuid, record_id uuid,
 source text CHECK(source IS NULL OR source IN ('team_collections','team_payments','team_financial_entries','team_finance_reversals','team_posted_finance_events','team_posted_finance_reversals','team_payment_requests','team_accepted_booking_prices','team_booking_finance')),
 event text NOT NULL CHECK(event IN ('contact.read','customer.create','customer.update','phone.search','billing.read','billing.write','identity.retire','identity.correct','finance.change','audit.read')),
 occurred_at timestamptz NOT NULL DEFAULT clock_timestamp()
);
ALTER TABLE mt_security.privacy_events ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON mt_security.privacy_events FROM PUBLIC,anon,authenticated,service_role;
CREATE INDEX privacy_events_recent ON mt_security.privacy_events(occurred_at DESC,id DESC);
CREATE FUNCTION mt_security.privacy_event(a uuid,q uuid,r uuid,e text) RETURNS void
LANGUAGE sql SECURITY DEFINER SET search_path='' AS $$
 INSERT INTO mt_security.privacy_events(actor,query_id,record_id,event) VALUES(a,q,r,e)
$$;
REVOKE ALL ON FUNCTION mt_security.privacy_event(uuid,uuid,uuid,text) FROM PUBLIC,anon,authenticated,service_role;
create or replace function public.mt_customer_contact(p_actor uuid,p_session uuid,p_query uuid) returns jsonb
language plpgsql security definer set search_path='' as $$
begin
 perform mt_security.customer_scope(p_actor,p_session,p_query);
 perform mt_security.privacy_event(p_actor,p_query,null,'contact.read');
 return (select jsonb_build_object('phone',phone,'email',email) from public.team_queries where id=p_query);
end $$;
create or replace function public.mt_customer_save(p_actor uuid,p_session uuid,p_query uuid,p_create boolean,p_details jsonb) returns jsonb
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
 perform mt_security.privacy_event(p_actor,p_query,null,case when p_create then 'customer.create' else 'customer.update' end);
 -- Restore the caller's context on success; exception subtransaction restores it on error.
 perform set_config('request.jwt.claims',coalesce(prior_claims,''),true);
 perform set_config('request.jwt.claim.sub',coalesce(prior_sub,''),true);
 return jsonb_build_object('id',saved.id,'reference',saved.reference);
exception when others then
 raise;
end $$;
create or replace function public.mt_customer_search_rows(p_actor uuid,p_session uuid) returns jsonb
language plpgsql security definer set search_path='' as $$
declare r text; n integer; b bigint:=floor(extract(epoch from clock_timestamp())/60); result jsonb;
begin
 r:=mt_security.customer_actor(p_actor,p_session);
 insert into mt_security.customer_search_limits values(p_actor,b,1)
 on conflict(uid) do update set requests=case when mt_security.customer_search_limits.bucket=excluded.bucket then mt_security.customer_search_limits.requests+1 else 1 end,bucket=excluded.bucket returning requests into n;
 if n>30 then raise exception 'Search rate limited' using errcode='54000'; end if;
 select coalesce(jsonb_agg(x),'[]'::jsonb) into result from (select id,phone from public.team_queries where r='admin' or owner_id=p_actor order by id limit 5001) x;
 if jsonb_array_length(result)>5000 then raise exception 'Search capacity exceeded' using errcode='54000'; end if;
 perform mt_security.privacy_event(p_actor,null,null,'phone.search');
 return result;
end $$;
create or replace function public.mt_customer_billing_read(p_actor uuid,p_session uuid,p_query uuid,p_invoice boolean) returns jsonb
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
 perform mt_security.privacy_event(p_actor,p_query,null,'billing.read');
 return jsonb_build_object('billing',b,'travel',t);
end $$;
create or replace function public.mt_customer_billing_write(p_actor uuid,p_session uuid,p_query uuid,p_mode text,p_data jsonb) returns boolean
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
 perform mt_security.privacy_event(p_actor,p_query,null,'billing.write');
 return true;
end $$;

-- Finance metadata only; no amounts, notes, invoice contents or transaction references.
CREATE FUNCTION mt_security.finance_privacy_event() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE j jsonb; q uuid; r uuid;
BEGIN
 j:=to_jsonb(NEW); q:=(j->>'query_id')::uuid; r:=coalesce(j->>'id',j->>'transaction_id',j->>'event_id')::uuid;
 INSERT INTO mt_security.privacy_events(actor,query_id,record_id,event,source) VALUES(auth.uid(),q,r,'finance.change',TG_TABLE_NAME);
 RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION mt_security.finance_privacy_event() FROM PUBLIC,anon,authenticated,service_role;
DO $$ DECLARE t text; BEGIN
 FOREACH t IN ARRAY ARRAY['team_collections','team_payments','team_financial_entries','team_finance_reversals','team_posted_finance_events','team_posted_finance_reversals','team_payment_requests','team_accepted_booking_prices','team_booking_finance'] LOOP
  EXECUTE format('CREATE TRIGGER phase7_privacy_event AFTER INSERT OR UPDATE ON public.%I FOR EACH ROW EXECUTE FUNCTION mt_security.finance_privacy_event()',t);
 END LOOP;
END $$;
-- Retire identity data from normal access, without deleting evidence or finance records.
-- Physical erasure and retention periods require an approved policy and hold review.
ALTER TABLE mt_security.identity_records ADD COLUMN retired_at timestamptz,
 ADD COLUMN retired_by uuid REFERENCES public.team_members(user_id) ON DELETE RESTRICT,
 ADD COLUMN retired_reason text CHECK(retired_reason IN ('correction','no-longer-required','withdrawal','duplicate')),
 ADD CONSTRAINT identity_retirement_complete CHECK((retired_at IS NULL AND retired_by IS NULL AND retired_reason IS NULL) OR (retired_at IS NOT NULL AND retired_by IS NOT NULL AND retired_reason IS NOT NULL));
DROP INDEX mt_security.identity_primary_once;
CREATE UNIQUE INDEX identity_primary_once ON mt_security.identity_records(query_id) WHERE kind='primary' AND retired_at IS NULL;
CREATE TABLE mt_security.identity_replacements (
 old_id uuid PRIMARY KEY REFERENCES mt_security.identity_records(id) ON DELETE RESTRICT,
 new_id uuid UNIQUE NOT NULL REFERENCES mt_security.identity_records(id) ON DELETE RESTRICT,
 CHECK(old_id<>new_id)
);
ALTER TABLE mt_security.identity_replacements ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON mt_security.identity_replacements FROM PUBLIC,anon,authenticated,service_role;
CREATE OR REPLACE FUNCTION public.mt_identity_list(p_actor uuid,p_session uuid,p_query uuid) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
BEGIN
 PERFORM mt_security.identity_scope(p_actor,p_session,p_query,false,false);
 INSERT INTO mt_security.identity_access_log(actor,query_id,action) VALUES(p_actor,p_query,'list');
 RETURN COALESCE((SELECT jsonb_agg(jsonb_build_object('id',id,'kind',kind,'scan',scan_state,'created_at',created_at) ORDER BY created_at,id) FROM mt_security.identity_records WHERE query_id=p_query AND retired_at IS NULL),'[]'::jsonb);
END $$;
CREATE OR REPLACE FUNCTION public.mt_identity_read(p_actor uuid,p_session uuid,p_query uuid,p_record uuid,p_action text) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE d mt_security.identity_records%rowtype;
BEGIN
 IF p_action IS NULL OR p_action NOT IN ('masked','reveal','download') THEN RAISE EXCEPTION 'Access denied' USING ERRCODE='42501'; END IF;
 PERFORM mt_security.identity_scope(p_actor,p_session,p_query,p_action<>'masked',p_action<>'masked');
 SELECT * INTO d FROM mt_security.identity_records WHERE id=p_record AND query_id=p_query AND retired_at IS NULL;
 IF NOT FOUND OR (p_action IN ('masked','reveal') AND d.kind NOT IN ('primary','traveller')) OR
 (p_action='download' AND (d.kind IN ('primary','traveller') OR d.scan_state<>'clean')) THEN RAISE EXCEPTION 'Access denied' USING ERRCODE='42501'; END IF;
 INSERT INTO mt_security.identity_access_log(actor,query_id,record_id,action) VALUES(p_actor,p_query,p_record,p_action);
 RETURN jsonb_build_object('kind',d.kind,'mime',d.mime,'cipher',d.cipher);
END $$;

CREATE FUNCTION public.mt_identity_retire(p_actor uuid,p_session uuid,p_query uuid,p_record uuid,p_reason text,p_new uuid DEFAULT NULL,p_cipher text DEFAULT NULL,p_kind text DEFAULT NULL) RETURNS boolean
LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE d mt_security.identity_records%rowtype;
BEGIN
 PERFORM mt_security.identity_scope(p_actor,p_session,p_query,true,true);
 IF p_reason IS NULL OR p_reason NOT IN ('correction','no-longer-required','withdrawal','duplicate') THEN RAISE EXCEPTION 'Invalid reason'; END IF;
 PERFORM pg_advisory_xact_lock(hashtextextended(p_query::text,4126));
 SELECT * INTO d FROM mt_security.identity_records WHERE id=p_record AND query_id=p_query AND retired_at IS NULL FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'Access denied' USING ERRCODE='42501'; END IF;
 IF p_reason='correction' THEN
  IF d.kind NOT IN ('primary','traveller') OR p_kind IS DISTINCT FROM d.kind OR p_new IS NULL OR p_cipher IS NULL OR NOT mt_security.customer_envelope(p_cipher) THEN RAISE EXCEPTION 'Invalid correction'; END IF;
 ELSE
  IF p_new IS NOT NULL OR p_cipher IS NOT NULL OR p_kind IS NOT NULL THEN RAISE EXCEPTION 'Invalid retirement'; END IF;
 END IF;
 UPDATE mt_security.identity_records SET retired_at=clock_timestamp(),retired_by=p_actor,retired_reason=p_reason WHERE id=p_record;
 IF p_reason='correction' THEN
  PERFORM public.mt_identity_put(p_actor,p_session,p_query,p_new,d.kind,NULL,p_cipher);
  INSERT INTO mt_security.identity_replacements VALUES(p_record,p_new);
 END IF;
 PERFORM mt_security.privacy_event(p_actor,p_query,p_record,case when p_reason='correction' then 'identity.correct' else 'identity.retire' end);
 RETURN true;
END $$;
REVOKE ALL ON FUNCTION public.mt_identity_retire(uuid,uuid,uuid,uuid,text,uuid,text,text) FROM PUBLIC,anon,authenticated,service_role;
GRANT EXECUTE ON FUNCTION public.mt_identity_retire(uuid,uuid,uuid,uuid,text,uuid,text,text) TO service_role;
-- Admin-only audit viewer: bounded result, fresh MFA, no plaintext data.
CREATE FUNCTION public.mt_privacy_recent() RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE result jsonb;
BEGIN
 PERFORM mt_security.require_session(true);
 IF NOT EXISTS(SELECT FROM public.team_members WHERE user_id=auth.uid() AND username='admin' AND role='admin') THEN RAISE EXCEPTION 'Access denied' USING ERRCODE='42501'; END IF;
 SELECT coalesce(jsonb_agg(x),'[]'::jsonb) INTO result FROM (
  SELECT p.event,p.source,p.query_id,p.record_id,p.occurred_at,coalesce(m.username,'system') AS actor
  FROM (
   SELECT event,source,query_id,record_id,occurred_at,actor FROM mt_security.privacy_events
   UNION ALL SELECT 'identity.'||action,'identity_records',query_id,record_id,occurred_at,actor FROM mt_security.identity_access_log
   UNION ALL SELECT 'security.'||operation,'sessions',NULL::uuid,NULL::uuid,at_time,actor FROM mt_security.events
  ) p LEFT JOIN public.team_members m ON m.user_id=p.actor
  ORDER BY p.occurred_at DESC LIMIT 100
 ) x;
 PERFORM mt_security.privacy_event(auth.uid(),NULL,NULL,'audit.read');
 RETURN result;
END $$;
REVOKE ALL ON FUNCTION public.mt_privacy_recent() FROM PUBLIC,anon,authenticated,service_role;
GRANT EXECUTE ON FUNCTION public.mt_privacy_recent() TO authenticated;
NOTIFY pgrst,'reload schema';
COMMIT;
