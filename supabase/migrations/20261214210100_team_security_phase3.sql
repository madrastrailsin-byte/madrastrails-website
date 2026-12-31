-- Enforce only after every existing team member has demonstrated a working, bound TOTP.
begin;
set local lock_timeout='5s';
set local search_path=pg_catalog,public;
do $$ begin
 lock table public.team_members in share mode;
 if exists(select from public.team_members m where not exists(
  select from mt_security.bindings b join auth.mfa_factors f on f.id=b.factor and f.user_id=b.uid
  where b.uid=m.user_id and f.factor_type='totp' and f.status='verified'
  and exists(select from mt_security.events e where e.subject=b.uid and e.operation='verified'
   and e.target in (select sid from mt_security.sessions where uid=b.uid and started>b.cutoff))))
 then raise exception 'Enrollment incomplete. Existing access controls retained.'; end if;
 if exists(select from public.team_members) and not exists(select from public.team_members where username='admin' and role='admin')
 then raise exception 'Administrator enrollment required'; end if;
 if exists(select from storage.buckets where id in ('team-supplier-tax-invoices','team-statutory-documents') and public)
 then raise exception 'Private bucket configuration required'; end if;
end $$;
-- Keep existing owner policies. Even permissive policies must intersect this gate.
do $$
declare t text;
begin
 for t in select tablename from pg_tables where schemaname='public' and left(tablename,5)='team_' loop
  execute format('alter table public.%I enable row level security',t);
  execute format('create policy phase3_session on public.%I as restrictive for all to authenticated
     using ((select public.mt_active(false))) with check ((select public.mt_active(false)))',t);
  execute format('revoke all on public.%I from public,anon',t);
 end loop;
end $$;
create policy phase3_object_session on storage.objects as restrictive for all to authenticated
 using (bucket_id not in ('team-supplier-tax-invoices','team-statutory-documents','itinerary-covers') or (select public.mt_active(false)))
 with check (bucket_id not in ('team-supplier-tax-invoices','team-statutory-documents','itinerary-covers') or (select public.mt_active(false)));
-- No private object SELECT or signing from browsers. Downloads are re-authorized and streamed.
create policy phase3_private_stream on storage.objects as restrictive for select to authenticated
 using (bucket_id not in ('team-supplier-tax-invoices','team-statutory-documents'));
create function public.mt_document(p_bucket text,p_path text) returns boolean
language plpgsql stable security definer set search_path='' as $$
begin
 perform mt_security.require_session(false);
 if not exists(select from public.team_members where user_id=auth.uid() and username='admin' and role='admin')
 then return false; end if;
 return case p_bucket
 when 'team-statutory-documents' then exists(select from public.team_statutory_booking_documents where object_path=p_path)
 when 'team-supplier-tax-invoices' then exists(select from public.team_supplier_documents where object_path=p_path)
 or exists(select from public.team_client_tax_invoices where kind='supplier' and object_path=p_path)
 else false end;
end $$;

-- Preserve audited signatures, defaults and return types. Only wrap Phase 2 definer RPCs.
-- Invoker functions select_team_preferred_quote and team_booking_finance retain caller RLS.
do $$
declare f record; decl text; calls text; stmt text; body text; fresh boolean; service_only boolean; wrapped integer:=0;
begin
 for f in select p.*,pg_get_function_arguments(p.oid) args,pg_get_function_result(p.oid) result,
   oidvectortypes(p.proargtypes) types from pg_proc p
   where p.pronamespace='public'::regnamespace and p.prosecdef and p.prorettype<>'trigger'::regtype
   and (has_function_privilege('authenticated',p.oid,'EXECUTE') or p.proname in ('post_team_verified_booking_price','record_team_commercial_acceptance'))
   and p.proname in (
   'get_team_posted_finance','approve_team_profit_release','attest_team_distribution_cash',
   'confirm_team_business_bank_opening','consume_team_request_limit','get_existing_collection_receipts',
   'record_team_posted_finance_event','get_team_agreed_financial_summary','get_team_booking_profit_release',
   'get_team_business_bank_workspace','get_team_finance_workspace','get_team_statutory_register','is_team_admin',
   'issue_team_receipt','publish_team_itinerary','record_team_business_bank_entry','record_team_customer_collection',
   'record_team_financial_transaction','register_team_statutory_document','reverse_team_financial_transaction',
   'reverse_team_posted_finance_event','review_team_business_bank_row','save_team_business_bank_qr',
   'save_team_supplier_document','save_team_supplier_tax_invoice','team_directory_is_admin','void_team_business_bank_entry',
   'team_tax_invoice_account','unpublish_team_itinerary','phase2_my_incentives','phase2_owner','phase2_query',
   'get_team_customer_collections','team_customer_price_history','submit_team_payment_request','pending_team_payments',
   'decide_team_payment','post_team_verified_booking_price','record_team_commercial_acceptance')
 loop
  wrapped:=wrapped+1;
  service_only:=f.proname in ('post_team_verified_booking_price','record_team_commercial_acceptance');
  fresh:=f.proname in ('decide_team_payment','approve_team_profit_release','attest_team_distribution_cash',
    'confirm_team_business_bank_opening','record_team_posted_finance_event','issue_team_receipt',
    'record_team_business_bank_entry','record_team_customer_collection','record_team_financial_transaction',
    'register_team_statutory_document','reverse_team_financial_transaction','reverse_team_posted_finance_event',
    'review_team_business_bank_row','save_team_business_bank_qr','save_team_supplier_document',
    'save_team_supplier_tax_invoice','void_team_business_bank_entry');
  execute format('alter function public.%I(%s) set schema mt_security',f.proname,f.types);
  execute format('revoke all on function mt_security.%I(%s) from public,authenticated,anon,service_role',f.proname,f.types);
  select coalesce(string_agg('$'||i,',' order by i),'') into calls from generate_series(1,f.pronargs) i;
  stmt:=format('mt_security.%I(%s)',f.proname,calls);
  if f.proretset then stmt:='return query select * from '||stmt||';';
  elsif f.prorettype='void'::regtype then stmt:='perform '||stmt||'; return;';
  else stmt:='return '||stmt||';'; end if;
  decl:=f.args;
  if service_only then
   decl:=decl||', p_mt_session uuid default null';
   body:='if not mt_security.live(p_actor,p_mt_session,true) then raise exception ''Fresh MFA required'' using errcode=''42501''; end if; ';
  elsif f.proname='consume_team_request_limit' then
   body:='if (auth.jwt()->>''role'') is distinct from ''service_role'' then perform mt_security.require_session(false); end if; ';
  else
   body:=format('perform mt_security.require_session(%L); ',fresh);
  end if;
  execute format('create function public.%I(%s) returns %s language plpgsql security definer set search_path='''' as %L',
   f.proname,decl,f.result,'begin '||body||stmt||' end');
  decl:=f.types||case when service_only then ',uuid' else '' end;
  execute format('revoke all on function public.%I(%s) from public,anon,authenticated,service_role',f.proname,decl);
  execute format('grant execute on function public.%I(%s) to %s',f.proname,decl,
   case when service_only then 'service_role' when f.proname='consume_team_request_limit' then 'authenticated,service_role' else 'authenticated' end);
 end loop;
 if wrapped<>39 then raise exception 'Unexpected Phase 2 RPC catalog (%)',wrapped; end if;
end $$;
-- Existing policy expressions reference these original helper OIDs. The private schema has no browser USAGE grant.
-- Safe boolean predicates used by stored policies only, alongside restrictive phase3_session.
grant execute on function mt_security.is_team_admin(),mt_security.team_directory_is_admin(),
 mt_security.phase2_query(uuid),mt_security.phase2_owner(uuid) to authenticated;
revoke all on all functions in schema mt_security from public,anon,service_role;
do $$ declare f regprocedure; begin
 for f in select oid::regprocedure from pg_proc where pronamespace='public'::regnamespace
 and proname in ('mt_login','mt_active','mt_status','mt_activate','mt_revoke','mt_monitor','mt_document') loop
  execute format('revoke all on function %s from public,anon,service_role',f);
  execute format('grant execute on function %s to authenticated',f);
 end loop;
end $$;
notify pgrst,'reload schema';
commit;
