BEGIN;

SET LOCAL lock_timeout = '5s';

LOCK TABLE public.team_queries IN ACCESS EXCLUSIVE MODE;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM public.team_queries
    WHERE id = '3622f268-efc7-4c59-9260-2e785c9c2a33'
    AND reference = 'MT-2026-0003'
    AND status = 'Confirmed'
    AND trip_type IS NULL
    AND lower(trim(destination)) = 'south africa'
  ) THEN
    RAISE EXCEPTION 'Unexpected booking state';
  END IF;

  IF EXISTS (
    SELECT 1 FROM public.team_accepted_booking_prices
    WHERE query_id = '3622f268-efc7-4c59-9260-2e785c9c2a33'
  ) THEN
    RAISE EXCEPTION 'Accepted price requires review';
  END IF;
END $$;

ALTER TABLE public.team_queries
DISABLE TRIGGER guard_team_trip_workflow;

UPDATE public.team_queries
SET trip_type = 'international'
WHERE id = '3622f268-efc7-4c59-9260-2e785c9c2a33';

ALTER TABLE public.team_queries
ENABLE TRIGGER guard_team_trip_workflow;

COMMIT;
