begin;

alter table public.team_queries
add column if not exists payment_booked boolean not null default false;

create or replace function public.mark_team_payment_booked()
returns trigger
language plpgsql security definer
set search_path = ''
as $$
begin
  if new.amount > 0
    and new.payment_date <= (now() at time zone 'Asia/Kolkata')::date
  then
    update public.team_queries
    set payment_booked = true,
        updated_at = clock_timestamp()
    where id = new.query_id
      and status in ('Draft', 'Shared')
      and not is_test
      and not payment_booked;
  end if;

  return new;
end;
$$;

revoke all on function public.mark_team_payment_booked()
from public, anon, authenticated, service_role;

create trigger mark_collection_booked
after insert on public.team_collections
for each row execute function public.mark_team_payment_booked();

create trigger mark_supplier_payment_booked
after insert on public.team_payments
for each row execute function public.mark_team_payment_booked();

commit;
