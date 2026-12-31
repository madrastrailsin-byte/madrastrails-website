BEGIN;
-- D+ candidate: staff-recorded consent evidence and retention review only.
-- No automatic deletion, no scanner release, no public upload endpoint.
CREATE TABLE mt_security.identity_consent_evidence (
 record_id uuid PRIMARY KEY REFERENCES mt_security.identity_records(id) DEFERRABLE INITIALLY DEFERRED,
 query_id uuid NOT NULL REFERENCES public.team_queries(id) ON DELETE RESTRICT,
 recorded_by uuid NOT NULL REFERENCES public.team_members(user_id) ON DELETE RESTRICT,
 purpose text NOT NULL CHECK (purpose IN ('visa','travel-booking','tax','visa-and-tax','travel-and-tax')),
 authority text NOT NULL CHECK (authority IN ('adult-self','parent-or-guardian')),
 notice_version text NOT NULL CHECK (notice_version='draft-v1'),
 recorded_at timestamptz NOT NULL DEFAULT clock_timestamp()
);
CREATE TABLE mt_security.identity_hold_events (
 id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
 query_id uuid NOT NULL REFERENCES public.team_queries(id) ON DELETE RESTRICT,
 actor uuid NOT NULL REFERENCES public.team_members(user_id) ON DELETE RESTRICT,
 held boolean NOT NULL,
 reason text NOT NULL CHECK(reason IN ('legal','dispute','regulatory','released')),
 occurred_at timestamptz NOT NULL DEFAULT clock_timestamp(),
 CHECK ((held AND reason<>'released') OR (NOT held AND reason='released'))
);
CREATE INDEX identity_hold_latest ON mt_security.identity_hold_events(query_id,id DESC);
ALTER TABLE mt_security.identity_consent_evidence ENABLE ROW LEVEL SECURITY;
ALTER TABLE mt_security.identity_hold_events ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON mt_security.identity_consent_evidence,mt_security.identity_hold_events FROM PUBLIC,anon,authenticated,service_role;
CREATE FUNCTION mt_security.require_identity_evidence() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
BEGIN
 IF NEW.kind NOT IN ('primary','traveller') THEN RAISE EXCEPTION 'Document intake disabled pending scanner and storage review' USING ERRCODE='42501'; END IF;
 IF NOT EXISTS(SELECT FROM mt_security.identity_consent_evidence e WHERE e.record_id=NEW.id AND e.query_id=NEW.query_id AND e.recorded_by=NEW.created_by) THEN
  RAISE EXCEPTION 'Consent evidence required' USING ERRCODE='42501';
 END IF;
 RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION mt_security.require_identity_evidence() FROM PUBLIC,anon,authenticated,service_role;
CREATE TRIGGER dplus_require_identity_evidence BEFORE INSERT ON mt_security.identity_records FOR EACH ROW EXECUTE FUNCTION mt_security.require_identity_evidence();
CREATE FUNCTION public.mt_identity_profile_with_evidence(p_actor uuid,p_session uuid,p_query uuid,p_record uuid,p_kind text,p_cipher text,p_previous uuid,p_purpose text,p_authority text) RETURNS uuid
LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
BEGIN
 PERFORM mt_security.identity_scope(p_actor,p_session,p_query,true,p_previous IS NOT NULL);
 IF p_kind IS NULL OR p_kind NOT IN ('primary','traveller') OR p_purpose IS NULL OR p_purpose NOT IN ('visa','travel-booking','tax','visa-and-tax','travel-and-tax') OR p_authority IS NULL OR p_authority NOT IN ('adult-self','parent-or-guardian') OR (p_kind='traveller' AND p_purpose IN ('tax','visa-and-tax','travel-and-tax')) THEN RAISE EXCEPTION 'Invalid evidence'; END IF;
 INSERT INTO mt_security.identity_consent_evidence(record_id,query_id,recorded_by,purpose,authority,notice_version) VALUES(p_record,p_query,p_actor,p_purpose,p_authority,'draft-v1');
 IF p_previous IS NULL THEN
  RETURN public.mt_identity_put(p_actor,p_session,p_query,p_record,p_kind,NULL,p_cipher);
 END IF;
 IF NOT public.mt_identity_retire(p_actor,p_session,p_query,p_previous,'correction',p_record,p_cipher,p_kind) THEN RAISE EXCEPTION 'Correction failed'; END IF;
 RETURN p_record;
END $$;
CREATE FUNCTION public.mt_identity_hold(p_actor uuid,p_session uuid,p_query uuid,p_held boolean,p_reason text) RETURNS boolean
LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
BEGIN
 PERFORM mt_security.identity_scope(p_actor,p_session,p_query,true,true);
 INSERT INTO mt_security.identity_hold_events(query_id,actor,held,reason) VALUES(p_query,p_actor,p_held,p_reason);
 RETURN true;
END $$;
CREATE FUNCTION public.mt_identity_retention_review(p_actor uuid,p_session uuid,p_query uuid) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE completed date; held boolean;
BEGIN
 PERFORM mt_security.identity_scope(p_actor,p_session,p_query,true,true);
 SELECT trip_completed_on INTO completed FROM public.team_queries WHERE id=p_query;
 SELECT h.held INTO held FROM mt_security.identity_hold_events h WHERE h.query_id=p_query ORDER BY h.id DESC LIMIT 1;
 RETURN jsonb_build_object('held',coalesce(held,false),'review_on',completed+60,'status',CASE WHEN coalesce(held,false) THEN 'hold' WHEN completed IS NULL THEN 'awaiting-completion' WHEN completed+60 <= (clock_timestamp() AT TIME ZONE 'Asia/Kolkata')::date THEN 'review-due' ELSE 'not-due' END,'record_count',(SELECT count(*) FROM mt_security.identity_records WHERE query_id=p_query),'evidence_count',(SELECT count(*) FROM mt_security.identity_consent_evidence WHERE query_id=p_query));
END $$;
REVOKE ALL ON FUNCTION public.mt_identity_profile_with_evidence(uuid,uuid,uuid,uuid,text,text,uuid,text,text), public.mt_identity_hold(uuid,uuid,uuid,boolean,text),public.mt_identity_retention_review(uuid,uuid,uuid) FROM PUBLIC,anon,authenticated,service_role;
GRANT EXECUTE ON FUNCTION public.mt_identity_profile_with_evidence(uuid,uuid,uuid,uuid,text,text,uuid,text,text), public.mt_identity_hold(uuid,uuid,uuid,boolean,text),public.mt_identity_retention_review(uuid,uuid,uuid) TO service_role;
NOTIFY pgrst,'reload schema';
COMMIT;
