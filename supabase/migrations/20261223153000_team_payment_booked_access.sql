begin;

grant select (payment_booked)
on public.team_queries
to authenticated;

commit;
