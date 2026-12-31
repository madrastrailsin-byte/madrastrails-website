-- Run only on a new, empty scratch cluster. The runner inserts the checked-in
-- MFA and Admin helper definitions at the marker. No migrations are applied.
begin;
create role authenticated;
create role anon;
create role service_role;
create schema auth;
create schema mt_security;
create function auth.uid() returns uuid language sql as $$select current_setting('test.uid')::uuid$$;
create function auth.jwt() returns jsonb language sql as $$
 select jsonb_build_object('session_id',auth.uid(),'aal','aal2','exp',extract(epoch from now())::bigint+900,
 'amr',jsonb_build_array(jsonb_build_object('method','totp','timestamp',extract(epoch from now())::bigint)))
$$;
create table team_members(user_id uuid,username text,role text);
create table auth.sessions(id uuid,user_id uuid,factor_id uuid,aal text,created_at timestamptz,not_after timestamptz);
create table auth.mfa_amr_claims(session_id uuid,authentication_method text,updated_at timestamptz);
create table auth.mfa_factors(user_id uuid,id uuid,status text,factor_type text);
create table mt_security.sessions(uid uuid,sid uuid,started timestamptz,activity timestamptz,revoked timestamptz,device uuid);
create table mt_security.bindings(uid uuid,factor uuid,cutoff timestamptz);
create table mt_security.devices(id uuid,uid uuid,revoked timestamptz);
create table team_business_bank_qr(singleton boolean primary key default true,png text,uploaded_by uuid,uploaded_at timestamptz);
create table team_queries(id uuid,owner_id uuid,status text,reference text,customer_name text,is_test boolean);
create table team_booking_finance(query_id uuid,booked_by uuid,is_personal boolean,booking_date date);
create table team_active_posted_collections(id uuid,query_id uuid,payment_date date,created_at timestamptz,amount numeric,payment_mode text);
create table team_active_posted_payments(like team_active_posted_collections);
create table team_active_posted_entries(id uuid,kind text,counterparty text,amount numeric);
create table team_distribution_postings(entry_id uuid,source text);
-- Synthetic outputs at the ledger boundary.
create function team_posted_finance_state(uuid) returns jsonb language sql as $$
 select '{"sales_before_tax":100,"customer_payable":105,"collected":30,"refunded":5,"supplier_paid":10,"supplier_payable":50,"supplier_outstanding":40,"supplier_unallocated":0}'::jsonb
$$;
create function team_booking_release_state(uuid,jsonb) returns jsonb language sql as $$
 select '{"approval_status":"approved","actual_distributable":20,"projected_profit":25,"payouts":[{"recipient":"Sree","allocated":4,"available":3},{"recipient":"Subi","allocated":4,"available":4}]}'::jsonb
$$;
-- HELPERS
grant select on team_queries to authenticated;
create policy fixture_select on team_queries for select to authenticated using(true);
create policy fixture_live on team_queries as restrictive for select to authenticated using(public.mt_active(false));
insert into team_members select md5(n)::uuid,n,case when n='admin' then 'admin' else 'staff' end from unnest(array['admin','sree','subi']) n;
insert into auth.sessions select user_id,user_id,user_id,'aal2',now(),null from team_members;
insert into auth.mfa_factors select user_id,user_id,'verified','totp' from team_members;
insert into auth.mfa_amr_claims select user_id,'totp',now() from team_members;
insert into mt_security.sessions select user_id,user_id,now(),now(),null,null from team_members;
insert into mt_security.bindings select user_id,user_id,now()-interval '1 hour' from team_members;
insert into team_queries select user_id,user_id,'Confirmed',username,username,false from team_members;
insert into team_active_posted_collections select gen_random_uuid(),id,current_date-i,now(),i,'UPI' from team_queries,generate_series(1,13) i;
insert into team_active_posted_payments select * from team_active_posted_collections;
insert into team_active_posted_entries values(md5('entry')::uuid,'profit_distribution','Sree',3);
insert into team_distribution_postings values(md5('entry')::uuid,'approved_profit');
set local role authenticated;
do $$
declare n text; section text; result jsonb;
begin
 foreach n in array array['sree','subi'] loop
  perform set_config('test.uid',md5(n),true);
  assert (select count(*)=1 and bool_and(reference=n) from team_queries);
  result:=staff_dashboard();
  assert result#>>'{business,sales}'='300' and result#>>'{business,verified}'='60';
  assert result#>>'{own,balance}'='80' and result#>>'{profit,allocated}'='12';
  assert result#>>'{profit,distributed}'=(case when n='sree' then '3' else '0' end);
  assert (result->'profit') - array['allocated','available','distributed']='{}';
  assert staff_bank_card()='{"qr":null}';
  foreach section in array array['Client Accounts','Collections','Payments'] loop
   result:=staff_register(section,1);
   assert result#>>'{rows,0,customer}'=n;
   assert not exists(select from jsonb_array_elements(result->'rows') x where x->>'customer' is distinct from n);
   if section<>'Client Accounts' then
    assert jsonb_array_length(result->'rows')=12 and result#>>'{rows,0,amount}'='1';
    assert staff_register(section,2)#>>'{rows,0,amount}'='13';
   end if;
  end loop;
  begin perform save_team_business_bank_qr(null); raise exception 'QR write permitted'; exception when insufficient_privilege then null; end;
  begin update team_business_bank_qr set png=null; raise exception 'direct update permitted'; exception when insufficient_privilege then null; end;
  begin perform staff_register('Bank Balances',1); raise exception 'unsupported section'; exception when invalid_parameter_value then null; end;
 end loop;
 perform set_config('test.uid',md5('admin'),true);
 perform require_team_finance_admin();
 assert (select count(*)=3 from team_queries);
 begin perform staff_dashboard(); raise exception 'admin entered staff path'; exception when insufficient_privilege then null; end;
end $$;
reset role;
create or replace function team_booking_release_state(uuid,jsonb) returns jsonb language sql as $$
 select '{"approval_status":"pending","payouts":[]}'::jsonb
$$;
set local role authenticated;
do $$
declare result jsonb;
begin
 perform set_config('test.uid',md5('subi'),true);
 result:=staff_dashboard();
 assert result#>'{business,verified}'='null'::jsonb;
 assert result#>'{business,estimated}'='null'::jsonb;
 assert result#>'{profit,allocated}'='null'::jsonb;
 assert result#>'{profit,available}'='null'::jsonb;
end $$;
reset role;
update mt_security.sessions set activity=now()-interval '16 minutes';
set local role authenticated;
do $$
begin
 perform set_config('test.uid',md5('sree'),true);
 assert not exists(select from team_queries);
 begin perform staff_dashboard(); raise exception 'expired'; exception when insufficient_privilege then null; end;
 begin perform staff_register('Payments',1); raise exception 'expired'; exception when insufficient_privilege then null; end;
 begin perform staff_bank_card(); raise exception 'expired'; exception when insufficient_privilege then null; end;
end $$;
set local role anon;
do $$begin
 begin perform staff_dashboard(); raise exception 'anon'; exception when insufficient_privilege then null; end;
end $$;
rollback;
