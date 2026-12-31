-- Disposable rehearsal only. Requires Batch A customer_actor/customer_scope.
BEGIN;
DO $$ BEGIN
 IF to_regprocedure('mt_security.customer_scope(uuid,uuid,uuid,boolean)') IS NULL OR to_regprocedure('mt_security.customer_envelope(text)') IS NULL THEN RAISE EXCEPTION 'Batch A enforcement missing'; END IF;
END $$;
CREATE TABLE mt_security.identity_records (
 id uuid PRIMARY KEY, query_id uuid NOT NULL REFERENCES public.team_queries(id) ON DELETE RESTRICT,
 kind text NOT NULL CHECK(kind IN ('primary','traveller','passport','pan','tcs-declaration')),
 mime text, cipher text NOT NULL CHECK(mt_security.customer_envelope(cipher) AND length(cipher)<=3800000),
 scan_state text NOT NULL CHECK(scan_state IN ('not-applicable','quarantined','clean','rejected')),
 created_by uuid NOT NULL REFERENCES public.team_members(user_id) ON DELETE RESTRICT,
 created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
 CHECK ((kind IN ('primary','traveller') AND mime IS NULL AND scan_state='not-applicable') OR
 (kind IN ('passport','pan','tcs-declaration') AND mime IS NOT NULL AND mime IN ('application/pdf','image/jpeg','image/png') AND scan_state<>'not-applicable'))
);
CREATE UNIQUE INDEX identity_primary_once ON mt_security.identity_records(query_id) WHERE kind='primary';
CREATE INDEX identity_query_records ON mt_security.identity_records(query_id,created_at);
CREATE TABLE mt_security.identity_access_log (
 id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
 actor uuid NOT NULL, query_id uuid NOT NULL, record_id uuid,
 action text NOT NULL CHECK(action IN ('list','create','masked','reveal','download')),
 occurred_at timestamptz NOT NULL DEFAULT clock_timestamp()
);
ALTER TABLE mt_security.identity_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE mt_security.identity_access_log ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON mt_security.identity_records,mt_security.identity_access_log FROM PUBLIC,anon,authenticated,service_role;
CREATE FUNCTION mt_security.identity_scope(a uuid,s uuid,q uuid,fresh boolean,admin_only boolean) RETURNS text
LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE r text;
BEGIN
 r:=mt_security.customer_scope(a,s,q,admin_only);
 IF fresh AND NOT mt_security.live(a,s,true) THEN RAISE EXCEPTION 'Fresh MFA required' USING ERRCODE='42501'; END IF;
 IF NOT EXISTS(SELECT FROM public.team_queries WHERE id=q AND NOT is_test) THEN RAISE EXCEPTION 'Access denied' USING ERRCODE='42501'; END IF;
 RETURN r;
END $$;
CREATE FUNCTION public.mt_identity_list(p_actor uuid,p_session uuid,p_query uuid) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
BEGIN
 PERFORM mt_security.identity_scope(p_actor,p_session,p_query,false,false);
 INSERT INTO mt_security.identity_access_log(actor,query_id,action) VALUES(p_actor,p_query,'list');
 RETURN COALESCE((SELECT jsonb_agg(jsonb_build_object('id',id,'kind',kind,'scan',scan_state,'created_at',created_at) ORDER BY created_at,id) FROM mt_security.identity_records WHERE query_id=p_query),'[]'::jsonb);
END $$;
CREATE FUNCTION public.mt_identity_put(p_actor uuid,p_session uuid,p_query uuid,p_record uuid,p_kind text,p_mime text,p_cipher text) RETURNS uuid
LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
BEGIN
 PERFORM mt_security.identity_scope(p_actor,p_session,p_query,true,false);
 -- Serializes uploads across callers without acquiring a conflicting row lock.
 PERFORM pg_advisory_xact_lock(hashtextextended(p_query::text,4126));
 IF (SELECT count(*) FROM mt_security.identity_records WHERE query_id=p_query)>=40 THEN RAISE EXCEPTION 'Record limit'; END IF;
 IF p_record IS NULL OR p_cipher IS NULL OR p_kind IS NULL THEN RAISE EXCEPTION 'Invalid record'; END IF;
 INSERT INTO mt_security.identity_records(id,query_id,kind,mime,cipher,scan_state,created_by)
 VALUES(p_record,p_query,p_kind,p_mime,p_cipher,CASE WHEN p_kind IN ('primary','traveller') THEN 'not-applicable' ELSE 'quarantined' END,p_actor);
 INSERT INTO mt_security.identity_access_log(actor,query_id,record_id,action) VALUES(p_actor,p_query,p_record,'create');
 RETURN p_record;
END $$;
CREATE FUNCTION public.mt_identity_read(p_actor uuid,p_session uuid,p_query uuid,p_record uuid,p_action text) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE d mt_security.identity_records%rowtype;
BEGIN
 IF p_action IS NULL OR p_action NOT IN ('masked','reveal','download') THEN RAISE EXCEPTION 'Access denied' USING ERRCODE='42501'; END IF;
 PERFORM mt_security.identity_scope(p_actor,p_session,p_query,p_action<>'masked',p_action<>'masked');
 SELECT * INTO d FROM mt_security.identity_records WHERE id=p_record AND query_id=p_query;
 IF NOT FOUND OR (p_action IN ('masked','reveal') AND d.kind NOT IN ('primary','traveller')) OR
 (p_action='download' AND (d.kind IN ('primary','traveller') OR d.scan_state<>'clean')) THEN RAISE EXCEPTION 'Access denied' USING ERRCODE='42501'; END IF;
 INSERT INTO mt_security.identity_access_log(actor,query_id,record_id,action) VALUES(p_actor,p_query,p_record,p_action);
 RETURN jsonb_build_object('kind',d.kind,'mime',d.mime,'cipher',d.cipher);
END $$;
-- No scan-release RPC exists. A trusted scanner must be integrated before release.
-- No browser or app deletion/overwrite path; subsequent retention policy must be reviewed.
REVOKE ALL ON FUNCTION mt_security.identity_scope(uuid,uuid,uuid,boolean,boolean) FROM PUBLIC,anon,authenticated,service_role;
REVOKE ALL ON FUNCTION public.mt_identity_list(uuid,uuid,uuid),public.mt_identity_put(uuid,uuid,uuid,uuid,text,text,text),public.mt_identity_read(uuid,uuid,uuid,uuid,text) FROM PUBLIC,anon,authenticated,service_role;
GRANT EXECUTE ON FUNCTION public.mt_identity_list(uuid,uuid,uuid),public.mt_identity_put(uuid,uuid,uuid,uuid,text,text,text),public.mt_identity_read(uuid,uuid,uuid,uuid,text) TO service_role;
-- Existing supplier/statutory file downloads also require fresh MFA.
CREATE OR REPLACE FUNCTION public.mt_document(p_bucket text,p_path text) RETURNS boolean
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path='' AS $$
BEGIN
 PERFORM mt_security.require_session(true);
 IF NOT EXISTS(SELECT FROM public.team_members WHERE user_id=auth.uid() AND username='admin' AND role='admin') THEN RETURN false; END IF;
 RETURN CASE p_bucket WHEN 'team-statutory-documents' THEN EXISTS(SELECT FROM public.team_statutory_booking_documents WHERE object_path=p_path)
 WHEN 'team-supplier-tax-invoices' THEN EXISTS(SELECT FROM public.team_supplier_documents WHERE object_path=p_path) OR EXISTS(SELECT FROM public.team_client_tax_invoices WHERE kind='supplier' AND object_path=p_path) ELSE false END;
END $$;
NOTIFY pgrst,'reload schema';
COMMIT;
