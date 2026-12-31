-- Disposable database only. Catalog checks do not replace runtime denial tests.
DO $$ DECLARE t text; r text; f regprocedure; BEGIN
 FOREACH t IN ARRAY ARRAY['privacy_events','identity_replacements'] LOOP
  IF NOT EXISTS(SELECT FROM pg_class WHERE oid=format('mt_security.%I',t)::regclass AND relrowsecurity) THEN RAISE EXCEPTION 'Private RLS missing'; END IF;
  FOREACH r IN ARRAY ARRAY['anon','authenticated','service_role'] LOOP
   IF has_table_privilege(r,format('mt_security.%I',t),'SELECT,INSERT,UPDATE,DELETE,TRUNCATE') OR has_any_column_privilege(r,format('mt_security.%I',t),'SELECT,INSERT,UPDATE,REFERENCES') THEN RAISE EXCEPTION 'Private table exposed'; END IF;
  END LOOP;
 END LOOP;
 f:='public.mt_identity_retire(uuid,uuid,uuid,uuid,text,uuid,text,text)'::regprocedure;
 IF has_function_privilege('anon',f,'EXECUTE') OR has_function_privilege('authenticated',f,'EXECUTE') OR NOT has_function_privilege('service_role',f,'EXECUTE') THEN RAISE EXCEPTION 'Retirement grants incorrect'; END IF;
 f:='public.mt_privacy_recent()'::regprocedure;
 IF has_function_privilege('anon',f,'EXECUTE') OR has_function_privilege('service_role',f,'EXECUTE') OR NOT has_function_privilege('authenticated',f,'EXECUTE') THEN RAISE EXCEPTION 'Audit viewer grants incorrect'; END IF;
 IF NOT EXISTS(SELECT FROM pg_indexes WHERE schemaname='mt_security' AND indexname='identity_primary_once' AND indexdef LIKE '%retired_at IS NULL%') THEN RAISE EXCEPTION 'Retirement index missing'; END IF;
 IF EXISTS(SELECT FROM mt_security.identity_replacements x JOIN mt_security.identity_records a ON a.id=x.old_id JOIN mt_security.identity_records b ON b.id=x.new_id WHERE a.retired_at IS NULL OR a.query_id<>b.query_id OR a.kind<>b.kind) THEN RAISE EXCEPTION 'Invalid correction chain'; END IF;
END $$;
