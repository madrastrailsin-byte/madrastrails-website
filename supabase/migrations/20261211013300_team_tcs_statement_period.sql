begin;

-- Official certificates can only be attached against recorded, unreversed
-- customer TCS from the certificate's own financial-year quarter.
create function public.guard_team_tcs_certificate_period()
returns trigger language plpgsql set search_path='' as $$
declare
 period_start date;
 period_end date;
 recorded numeric;
begin
 if new.kind not in ('tcs_form_133','tcs_form_27d') then return new; end if;
 period_start := (make_date((new.detail->>'financialYear')::integer,4,1)
   +make_interval(months=>3*((new.detail->>'quarter')::integer-1)))::date;
 period_end := (period_start+interval '3 months')::date;
 select coalesce(sum(c.tcs_collected),0) into recorded from public.team_active_posted_collections c
   where c.query_id=new.query_id and c.payment_date>=period_start and c.payment_date<period_end;
 if recorded<(new.detail->>'amount')::numeric then
   raise exception 'The certificate exceeds recorded TCS for the selected quarter.' using errcode='22023';
 end if;
 return new;
end;
$$;
create trigger guard_team_tcs_certificate_period before insert on public.team_statutory_booking_documents
 for each row execute function public.guard_team_tcs_certificate_period();
revoke all on function public.guard_team_tcs_certificate_period() from public,anon,authenticated,service_role;
commit;
