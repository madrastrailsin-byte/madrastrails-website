BEGIN;
CREATE TABLE IF NOT EXISTS public.team_customer_billing_details (
 query_id uuid PRIMARY KEY REFERENCES public.team_queries(id) ON DELETE RESTRICT,
 billing_address text NOT NULL CHECK (length(billing_address) BETWEEN 1 AND 1500),
 gstin text CHECK (gstin IS NULL OR gstin ~ '^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][A-Z0-9]Z[A-Z0-9]$'),
 place_of_supply text NOT NULL CHECK (length(place_of_supply) BETWEEN 1 AND 150),
 updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.team_customer_billing_details ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.team_customer_billing_details FROM public, anon, authenticated;
GRANT SELECT, INSERT, UPDATE ON public.team_customer_billing_details TO authenticated;
CREATE POLICY "Finance admin reads billing details" ON public.team_customer_billing_details FOR SELECT TO authenticated USING (public.is_team_admin() IS TRUE);
CREATE POLICY "Finance admin inserts billing details" ON public.team_customer_billing_details FOR INSERT TO authenticated WITH CHECK (public.is_team_admin() IS TRUE AND EXISTS (SELECT 1 FROM public.team_queries q WHERE q.id=query_id AND NOT q.is_test));
CREATE POLICY "Finance admin updates billing details" ON public.team_customer_billing_details FOR UPDATE TO authenticated USING (public.is_team_admin() IS TRUE) WITH CHECK (public.is_team_admin() IS TRUE AND EXISTS (SELECT 1 FROM public.team_queries q WHERE q.id=query_id AND NOT q.is_test));
COMMIT;
