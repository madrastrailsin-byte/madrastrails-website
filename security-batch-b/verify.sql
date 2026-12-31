-- Read-only catalog assertions; execute on the isolated migrated database only.
DO $$
DECLARE f record; t text; role_name text; expected text; cnt integer;
BEGIN
 FOR t IN SELECT unnest(ARRAY['identity_records','identity_access_log']) LOOP
  IF NOT EXISTS(SELECT FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace WHERE n.nspname='mt_security' AND c.relname=t AND c.relrowsecurity) THEN RAISE EXCEPTION 'Missing identity RLS: %',t; END IF;
  FOREACH role_name IN ARRAY ARRAY['anon','authenticated','service_role'] LOOP
   IF has_table_privilege(role_name,format('mt_security.%I',t),'SELECT,INSERT,UPDATE,DELETE,TRUNCATE') OR has_any_column_privilege(role_name,format('mt_security.%I',t),'SELECT,INSERT,UPDATE,REFERENCES') THEN RAISE EXCEPTION 'Direct identity access: %.%',role_name,t; END IF;
  END LOOP;
 END LOOP;
 FOREACH expected IN ARRAY ARRAY['mt_identity_list','mt_identity_put','mt_identity_read'] LOOP
  SELECT count(*) INTO cnt FROM pg_proc WHERE pronamespace='public'::regnamespace AND proname=expected;
  IF cnt<>1 THEN RAISE EXCEPTION 'Missing/ambiguous identity RPC %',expected; END IF;
  FOR f IN SELECT oid,prosecdef FROM pg_proc WHERE pronamespace='public'::regnamespace AND proname=expected LOOP
   IF NOT f.prosecdef OR has_function_privilege('anon',f.oid,'EXECUTE') OR has_function_privilege('authenticated',f.oid,'EXECUTE') OR NOT has_function_privilege('service_role',f.oid,'EXECUTE') THEN RAISE EXCEPTION 'Identity RPC grants: %',expected; END IF;
  END LOOP;
 END LOOP;
 -- Ensure approval/post/reversal wrappers exist, require fresh MFA, and do not grant anonymous execution.
 FOREACH expected IN ARRAY ARRAY['decide_team_payment','record_team_financial_transaction','record_team_customer_collection','reverse_team_financial_transaction','reverse_team_posted_finance_event','record_team_posted_finance_event','approve_team_profit_release','attest_team_distribution_cash'] LOOP
  SELECT count(*) INTO cnt FROM pg_proc WHERE pronamespace='public'::regnamespace AND proname=expected;
  IF cnt<1 THEN RAISE EXCEPTION 'Missing financial RPC %',expected; END IF;
  FOR f IN SELECT oid,prosrc FROM pg_proc WHERE pronamespace='public'::regnamespace AND proname=expected LOOP
   IF f.prosrc NOT LIKE '%mt_security.require_session(%true%)%' AND f.prosrc NOT LIKE '%mt_security.require_session(%t%)%' THEN RAISE EXCEPTION 'Missing fresh MFA wrapper: %',expected; END IF;
   IF has_function_privilege('anon',f.oid,'EXECUTE') OR has_function_privilege('service_role',f.oid,'EXECUTE') THEN RAISE EXCEPTION 'Unexpected finance RPC grant: %',expected; END IF;
  END LOOP;
 END LOOP;
 FOREACH t IN ARRAY ARRAY['team_collections','team_payments','team_financial_entries','team_finance_reversals','team_posted_finance_events','team_posted_finance_reversals','team_payment_requests','team_accepted_booking_prices','team_booking_finance'] LOOP
  IF NOT EXISTS(SELECT FROM pg_trigger WHERE tgrelid=format('public.%I',t)::regclass AND tgname='phase2_history' AND tgenabled<>'D') THEN RAISE EXCEPTION 'Missing ledger immutability trigger: %',t; END IF;
  FOREACH role_name IN ARRAY ARRAY['anon','authenticated','service_role'] LOOP
   IF has_table_privilege(role_name,format('public.%I',t),'DELETE,TRUNCATE') THEN RAISE EXCEPTION 'Direct financial deletion grant: %.%',role_name,t; END IF;
  END LOOP;
 END LOOP;
END $$;
