-- Track trip operations separately from the accepted booking and financial ledger.
alter table public.team_queries
  add column followup_pending boolean not null default false,
  add column trip_completed_on date;

create function public.guard_team_booking_workflow()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.status not in ('Draft', 'Shared') then
    new.followup_pending := false;
  end if;

  if new.trip_completed_on is not null then
    if new.status not in ('Confirmed', 'Cancelled') or
      (tg_op = 'INSERT' or old.trip_completed_on is distinct from new.trip_completed_on)
        and (new.status <> 'Confirmed' or
             new.trip_completed_on > (now() at time zone 'Asia/Kolkata')::date or
             new.trip_completed_on < new.travel_date) then
      raise exception 'Completion requires a confirmed trip and an actual trip end date between departure and today.'
        using errcode = '22023';
    end if;
  end if;
  return new;
end;
$$;

create trigger guard_team_booking_workflow
  before insert or update of status, followup_pending, trip_completed_on on public.team_queries
  for each row execute function public.guard_team_booking_workflow();
