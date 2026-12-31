BEGIN;

CREATE OR REPLACE FUNCTION mt_security.live(
  who uuid, session_id_in uuid, step_up boolean
)
RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER
SET search_path=''
AS $$
SELECT EXISTS (
  SELECT 1
  FROM mt_security.sessions s
  JOIN mt_security.bindings b ON b.uid=s.uid
  JOIN public.team_members m ON m.user_id=s.uid
  JOIN auth.sessions a ON a.id=s.sid AND a.user_id=s.uid
  WHERE s.uid=who
  AND s.sid=session_id_in
  AND (m.username,m.role) IN (
    ('admin','admin'),('sree','staff'),('subi','staff')
  )
  AND s.revoked IS NULL
  AND s.started>b.cutoff
  AND a.created_at=s.started
  AND (a.not_after IS NULL OR a.not_after>statement_timestamp())
  AND s.started>statement_timestamp()-interval '8 hours'
  AND s.activity>statement_timestamp()-interval '60 minutes'
  AND (s.device IS NULL OR EXISTS (
    SELECT 1 FROM mt_security.devices d
    WHERE d.id=s.device AND d.uid=who AND d.revoked IS NULL
  ))
);
$$;

CREATE OR REPLACE FUNCTION public.mt_active(
  p_fresh boolean DEFAULT false
)
RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER
SET search_path=''
AS $$
SELECT COALESCE(
  (auth.jwt()->>'exp')::bigint >
    extract(epoch FROM statement_timestamp())
  AND EXISTS (
    SELECT 1 FROM jsonb_array_elements(auth.jwt()->'amr') a
    WHERE a->>'method'='password'
  )
  AND mt_security.live(auth.uid(),mt_security.sid(),false),
  false
);
$$;

CREATE OR REPLACE FUNCTION mt_security.require_session(
  fresh boolean
)
RETURNS void LANGUAGE plpgsql
SET search_path=''
AS $$
BEGIN
  IF NOT public.mt_active(false) THEN
    RAISE EXCEPTION 'Please sign in again' USING errcode='42501';
  END IF;
END;
$$;

CREATE OR REPLACE FUNCTION public.mt_activate(
  p_ticket text DEFAULT NULL,
  p_device_hash text DEFAULT NULL,
  p_label text DEFAULT NULL
)
RETURNS boolean
LANGUAGE plpgsql SECURITY DEFINER
SET search_path=''
AS $$
DECLARE
  who uuid := auth.uid();
  a auth.sessions;
  b mt_security.bindings;
BEGIN
  SELECT * INTO STRICT b
  FROM mt_security.bindings
  WHERE uid=who FOR UPDATE;

  SELECT * INTO STRICT a
  FROM auth.sessions
  WHERE id=mt_security.sid() AND user_id=who;

  IF NOT EXISTS (
    SELECT 1 FROM public.team_members
    WHERE user_id=who AND (username,role) IN (
      ('admin','admin'),('sree','staff'),('subi','staff')
    )
  ) OR NOT EXISTS (
    SELECT 1 FROM jsonb_array_elements(auth.jwt()->'amr') x
    WHERE x->>'method'='password'
  ) OR COALESCE(
    (auth.jwt()->>'exp')::bigint <=
      extract(epoch FROM clock_timestamp()),true
  ) THEN
    RAISE EXCEPTION 'Invalid login';
  END IF;

  IF EXISTS (
    SELECT 1 FROM mt_security.sessions WHERE sid=a.id
  ) THEN
    PERFORM mt_security.require_session(false);
    RETURN false;
  END IF;

  IF a.created_at<=b.cutoff
  OR a.created_at<=clock_timestamp()-interval '5 minutes'
  OR (a.not_after IS NOT NULL AND a.not_after<=clock_timestamp())
  THEN
    RAISE EXCEPTION 'Please sign in again';
  END IF;

  INSERT INTO mt_security.sessions(sid,uid,started)
  VALUES(a.id,who,a.created_at);

  PERFORM mt_security.require_session(false);

  INSERT INTO mt_security.events(actor,subject,operation,target)
  VALUES(who,who,'password_login',a.id);

  RETURN false;
END;
$$;

CREATE OR REPLACE FUNCTION public.mt_login()
RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER
SET search_path=''
AS $$
SELECT jsonb_build_object(
  'username',m.username,
  'factor',NULL,
  'enrollment',false,
  'active',public.mt_active(false),
  'fresh',public.mt_active(false)
)
FROM public.team_members m
JOIN auth.sessions a ON a.user_id=m.user_id
WHERE m.user_id=auth.uid()
AND a.id=mt_security.sid();
$$;

CREATE OR REPLACE FUNCTION public.mt_status(
  p_touch boolean DEFAULT false
)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER
SET search_path=''
AS $$
DECLARE s mt_security.sessions;
BEGIN
  PERFORM mt_security.require_session(false);

  IF p_touch THEN
    UPDATE mt_security.sessions
    SET activity=clock_timestamp()
    WHERE sid=mt_security.sid()
    AND revoked IS NULL
    AND activity>clock_timestamp()-interval '60 minutes'
    AND started>clock_timestamp()-interval '8 hours';

    IF NOT FOUND THEN
      RAISE EXCEPTION 'Session expired';
    END IF;
  END IF;

  SELECT * INTO STRICT s FROM mt_security.sessions
  WHERE sid=mt_security.sid();

  RETURN jsonb_build_object(
    'session',s.sid,
    'active',true,
    'fresh',true,
    'member',(
      SELECT jsonb_build_object(
        'id',m.user_id,
        'role',m.role,
        'username',m.username
      )
      FROM public.team_members m
      WHERE m.user_id=s.uid AND m.user_id=auth.uid()
    ),
    'expires',least(
      s.activity+interval '60 minutes',
      s.started+interval '8 hours'
    )
  );
END;
$$;


REVOKE EXECUTE ON FUNCTION public.mt_status(boolean)
FROM PUBLIC, anon;

GRANT EXECUTE ON FUNCTION public.mt_status(boolean)
TO authenticated;

NOTIFY pgrst, 'reload schema';

COMMIT;
