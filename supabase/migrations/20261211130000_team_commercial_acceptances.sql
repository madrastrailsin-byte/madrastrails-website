begin;

create table public.team_commercial_acceptances (
  id uuid primary key default gen_random_uuid(),
  query_id uuid not null references public.team_queries(id),
  quote_id uuid references public.team_vendor_quotes(id),
  option_id text,
  agreed_paise bigint not null check (agreed_paise between 1 and 9007199254740991),
  agreement_reference text not null check (length(btrim(agreement_reference)) between 1 and 500),
  recorded_by uuid not null references public.team_members(user_id),
  recorded_at timestamptz not null default clock_timestamp(),
  check ((quote_id is null) = (option_id is null))
);
create unique index team_commercial_acceptance_reference
  on public.team_commercial_acceptances(query_id, lower(agreement_reference));
alter table public.team_commercial_acceptances enable row level security;
revoke all on public.team_commercial_acceptances from public, anon, authenticated, service_role;
grant select on public.team_commercial_acceptances to authenticated;
create policy "Booking team reads commercial acceptance" on public.team_commercial_acceptances
  for select to authenticated using (
    public.is_team_admin() or exists (
      select 1 from public.team_queries q join public.team_members m on m.user_id = q.owner_id
      where q.id = query_id and m.user_id = auth.uid()
    )
  );

-- Commercial evidence is separate from statutory reviews, booking status and the posted ledger.
create function public.record_team_commercial_acceptance(
  p_actor uuid, p_query uuid, p_quote uuid, p_option text,
  p_revision timestamptz, p_agreed bigint, p_reference text
) returns public.team_commercial_acceptances
language plpgsql security definer set search_path = '' as $$
declare
  booking public.team_queries;
  prior public.team_commercial_acceptances;
  agreed bigint;
begin
  select * into booking from public.team_queries where id = p_query for update;
  if booking.id is null or booking.is_test or booking.status = 'Cancelled' or p_query not in (
    '1d89a284-be79-4465-b4cd-0ed0a8cf1262', '3622f268-efc7-4c59-9260-2e785c9c2a33',
    '085b1e8b-4d23-4909-8791-0d95fcfc6384'
  ) or not exists (
    select 1 from public.team_members where user_id = p_actor and (user_id = booking.owner_id or role = 'admin')
  ) then
    raise exception 'Booking access denied.' using errcode = '42501';
  end if;
  if coalesce(length(btrim(p_reference)), 0) not between 1 and 500 then
    raise exception 'Enter a customer agreement reference.' using errcode = '22023';
  end if;

  if p_quote is null then
    if p_option is not null or exists (select 1 from public.team_vendor_quotes where query_id = p_query and selected) then
      raise exception 'Use the preferred quotation to record acceptance.' using errcode = '22023';
    end if;
    select (customer_payable * 100)::bigint into agreed
      from public.team_booking_finance where query_id = p_query for share;
  else
    perform 1 from public.team_vendor_quotes v
      where v.id = p_quote and v.query_id = p_query and v.selected and v.updated_at = p_revision
        and exists (select 1 from jsonb_array_elements(v.options) o where o->>'id' = p_option)
      for share;
    if not found then
      raise exception 'The preferred quotation changed. Reload and try again.' using errcode = '40001';
    end if;
    agreed := p_agreed;
  end if;
  if agreed is null or agreed <= 0 or agreed <> p_agreed then
    raise exception 'Check the agreed customer amount.' using errcode = '22023';
  end if;

  p_reference := btrim(p_reference);
  select * into prior from public.team_commercial_acceptances
    where query_id = p_query and lower(agreement_reference) = lower(p_reference);
  if found then
    if (prior.quote_id, prior.option_id, prior.agreed_paise) is distinct from (p_quote, p_option, agreed) then
      raise exception 'This agreement reference was already recorded with different details.' using errcode = '23505';
    end if;
    return prior;
  end if;
  insert into public.team_commercial_acceptances(query_id, quote_id, option_id, agreed_paise, agreement_reference, recorded_by)
    values (p_query, p_quote, p_option, agreed, p_reference, p_actor) returning * into prior;
  return prior;
end;
$$;
revoke execute on function public.record_team_commercial_acceptance(uuid,uuid,uuid,text,timestamptz,bigint,text)
  from public, anon, authenticated;
grant execute on function public.record_team_commercial_acceptance(uuid,uuid,uuid,text,timestamptz,bigint,text) to service_role;

commit;
