begin;

-- The release and bank-cash attestations are append-only bookkeeping records.
create table public.team_profit_release_approvals (
  id uuid primary key,
  query_id uuid not null references public.team_queries(id) on delete restrict,
  reviewed_ledger jsonb not null,
  reserves numeric(14,2) not null check(reserves>=0),
  approved_amount numeric(14,2) not null check(approved_amount>=0),
  evidence text not null check(length(btrim(evidence)) between 1 and 160),
  approved_by uuid not null references public.team_members(user_id),
  approved_at timestamptz not null default clock_timestamp()
);
create index team_profit_release_booking on public.team_profit_release_approvals(query_id,approved_at desc,id desc);

create table public.team_profit_cash_attestations (
  id uuid primary key,
  amount numeric(14,2) not null check(amount>=0),
  evidence text not null unique check(length(btrim(evidence)) between 1 and 160),
  cash_basis jsonb not null,
  approved_by uuid not null references public.team_members(user_id),
  approved_at timestamptz not null default clock_timestamp()
);

create table public.team_distribution_postings (
  entry_id uuid primary key references public.team_financial_entries(id) on delete restrict,
  query_id uuid not null references public.team_queries(id) on delete restrict,
  approval_id uuid references public.team_profit_release_approvals(id) on delete restrict,
  cash_attestation_id uuid not null references public.team_profit_cash_attestations(id) on delete restrict,
  source text not null check(source in ('approved_profit','supplier_tcs')),
  check ((source='approved_profit')=(approval_id is not null))
);
create index team_distribution_posting_booking on public.team_distribution_postings(query_id,source);

alter table public.team_profit_release_approvals enable row level security;
alter table public.team_profit_cash_attestations enable row level security;
alter table public.team_distribution_postings enable row level security;
revoke all on public.team_profit_release_approvals,public.team_profit_cash_attestations,public.team_distribution_postings
 from public,anon,authenticated,service_role;

create function public.team_calculate_profit_candidate(ledger jsonb,reserves numeric)
returns numeric language sql immutable set search_path='' as $$
  -- This is the database-side equivalent of distributableCandidate. Invoice
  -- gross already contains supplier taxes. Only cash GST ITC recovery enters
  -- shareable cash. Supplier TCS recoveries enter the company fund separately.
  select case when ledger is not null and reserves>=0 and ledger->>'supplier_complete'='true'
    and (ledger->>'supplier_unallocated')::numeric=0
    and (ledger->>'gst_itc_pending_invoices')::integer=0
    and (ledger->>'collected')::numeric-(ledger->>'refunded')::numeric >= (ledger->>'customer_payable')::numeric
    and ledger->>'direct_expenses_due' is not null
    and ledger->>'gst_assessed' is not null and ledger->>'tcs_assessed' is not null
    and ledger->>'supplier_outstanding' is not null
    then greatest(0,(ledger->>'customer_payable')::numeric
      +(ledger->>'gst_itc_recovered')::numeric
      -(ledger->>'supplier_paid')::numeric-(ledger->>'supplier_outstanding')::numeric
      -greatest((ledger->>'direct_expenses_due')::numeric,(ledger->>'direct_expenses_paid')::numeric)
      -greatest((ledger->>'gst_remitted')::numeric,(ledger->>'gst_assessed')::numeric-(ledger->>'gst_itc_utilized')::numeric)
      -greatest((ledger->>'tcs_remitted')::numeric,(ledger->>'tcs_assessed')::numeric)-reserves)
    end;
$$;

create function public.team_split_approved_profit(total numeric)
returns table(recipient text,percentage integer,allocated numeric)
language sql immutable strict set search_path='' as $$
  with shares as (
    select s.recipient,s.pct,trunc(total*s.pct) as paise,
      mod(total*s.pct,1) as remainder,s.tie
    from (values ('Company Corpus',40,1),('Gideon',20,2),('Sree',20,3),('Subi',20,4)) s(recipient,pct,tie)
  ), ranked as (
    select *,row_number() over(order by remainder desc,tie) rank,
      round(total*100)-sum(paise) over() as leftover from shares
  )
  select recipient,pct,(paise+case when rank<=leftover then 1 else 0 end)/100 from ranked order by tie;
$$;

create function public.team_profit_review_ledger(p_query uuid,ledger jsonb)
returns jsonb language sql stable strict set search_path='' as $$
  select ledger||jsonb_build_object('review_evidence',md5(jsonb_build_array(
    (select jsonb_agg(c.id order by c.id) from public.team_active_posted_collections c where c.query_id=p_query),
    (select jsonb_agg(p.id order by p.id) from public.team_active_posted_payments p where p.query_id=p_query),
    (select jsonb_agg(e.id order by e.id) from public.team_active_posted_entries e where e.query_id=p_query and e.kind='customer_refund'),
    (select jsonb_agg(e.id order by e.id) from public.team_active_posted_finance_events e where e.query_id=p_query
      and e.kind not in ('supplier_tcs_verified','supplier_tcs_utilized','supplier_tcs_recovered'))
  )::text));
$$;

create function public.team_profit_release_basis(ledger jsonb)
returns jsonb language sql immutable strict set search_path='' as $$
  -- PAN credit events fund Company Corpus independently. They cannot change
  -- the operating profit approval or its entitlement.
  select ledger-array['supplier_tcs_invoiced','supplier_tcs_verified','supplier_tcs_utilized','supplier_tcs_recovered'];
$$;

create function public.team_booking_release_state(p_query uuid,p_ledger jsonb)
returns jsonb language sql stable set search_path='' as $$
  with latest as (
    select * from public.team_profit_release_approvals a where a.query_id=p_query
    order by a.approved_at desc,a.id desc limit 1
  ), current_approval as (
    select l.* from latest l join public.team_queries q on q.id=l.query_id
    left join public.team_booking_finance b on b.query_id=q.id
    where q.status='Confirmed' and not q.is_test and not coalesce(b.is_personal,false)
      and public.team_profit_release_basis(l.reviewed_ledger)=
        public.team_profit_release_basis(public.team_profit_review_ledger(p_query,p_ledger))
  ), used as (
    select e.counterparty,sum(e.amount) total
    from public.team_distribution_postings d join public.team_active_posted_entries e on e.id=d.entry_id
    where d.query_id=p_query and d.source='approved_profit' group by e.counterparty
  )
  select jsonb_build_object(
    'approval_id',(select id from current_approval),
    'approval_status',case when exists(select 1 from current_approval) then 'approved'
      when exists(select 1 from latest) then 'stale' else 'pending' end,
    'approved_amount',(select approved_amount from current_approval),
    'actual_distributable',(select approved_amount from current_approval),
    'projected_profit',(select (a.financial->>'projectedShareableProfit')::numeric/100
      from public.team_accepted_booking_prices a where a.query_id=p_query order by a.revision desc limit 1),
    'distributed',coalesce((select sum(e.amount) from public.team_distribution_postings d
      join public.team_active_posted_entries e on e.id=d.entry_id
      where d.query_id=p_query and e.kind='profit_distribution'),0),
    'payouts',coalesce((select jsonb_agg(jsonb_build_object('recipient',s.recipient,'allocated',s.allocated,
      'used',coalesce(u.total,0),'available',greatest(s.allocated-coalesce(u.total,0),0)))
      from current_approval a cross join lateral public.team_split_approved_profit(a.approved_amount) s
      left join used u on u.counterparty=s.recipient),'[]'::jsonb)
  );
$$;

create function public.approve_team_profit_release(
  p_id uuid,p_query uuid,p_reserves numeric,p_expected numeric,p_evidence text,p_expected_ledger jsonb
)
returns uuid language plpgsql security definer set search_path='' as $$
declare
  ledger jsonb;
  candidate numeric;
  existing public.team_profit_release_approvals;
  current_release jsonb;
begin
  perform public.require_team_finance_admin();
  perform public.lock_team_cash_posting();
  if p_id is null or p_query is null or p_reserves is null or p_expected is null or
    p_reserves<0 or p_expected<0 or p_reserves>999999999999.99 or p_expected>999999999999.99 or
    p_reserves<>round(p_reserves,2) or p_expected<>round(p_expected,2) or
    p_evidence is null or length(btrim(p_evidence)) not between 1 and 160 or
    jsonb_typeof(p_expected_ledger) is distinct from 'object' then
    raise exception 'Enter reviewed reserves, amount and evidence.' using errcode='22023';
  end if;
  select * into existing from public.team_profit_release_approvals where id=p_id;
  if found then
    if (existing.query_id,existing.approved_by,existing.reserves,existing.approved_amount,existing.evidence,existing.reviewed_ledger)
      is distinct from (p_query,auth.uid(),p_reserves,p_expected,btrim(p_evidence),p_expected_ledger) then
      raise exception 'This approval key has different details.' using errcode='23505';
    end if;
    return p_id;
  end if;
  perform 1 from public.team_queries q where q.id=p_query and q.status='Confirmed' and not q.is_test
    and not exists(select 1 from public.team_booking_finance b where b.query_id=q.id and b.is_personal)
    for share of q;
  if not found then raise exception 'A confirmed business booking is required.' using errcode='22023'; end if;
  ledger := public.team_profit_review_ledger(p_query,public.team_posted_finance_state(p_query));
  if ledger is distinct from p_expected_ledger then
    raise exception 'The ledger changed. Reload and review the current reconciliation.' using errcode='40001';
  end if;
  candidate := public.team_calculate_profit_candidate(ledger,p_reserves);
  if candidate is null then raise exception 'Complete the booking reconciliation before approval.' using errcode='22023'; end if;
  if candidate<>p_expected then raise exception 'The available cash changed. Reload and review the booking.' using errcode='40001'; end if;
  current_release := public.team_booking_release_state(p_query,ledger);
  if current_release->>'approval_status'='approved' and exists(
    select 1 from public.team_profit_release_approvals a
    where a.id=(current_release->>'approval_id')::uuid and a.reserves=p_reserves
  ) then
    raise exception 'This ledger and reserve amount are already approved.' using errcode='23505';
  end if;
  if exists (
    select 1 from public.team_split_approved_profit(candidate) s join (
      select e.counterparty,sum(e.amount) used from public.team_distribution_postings d
      join public.team_active_posted_entries e on e.id=d.entry_id
      where d.query_id=p_query and d.source='approved_profit' group by e.counterparty
    ) u on u.counterparty=s.recipient where u.used>s.allocated
  ) then raise exception 'Prior payments exceed a recalculated share. Reconcile those postings first.' using errcode='22023'; end if;
  insert into public.team_profit_release_approvals(id,query_id,reviewed_ledger,reserves,approved_amount,evidence,approved_by)
    values(p_id,p_query,ledger,p_reserves,candidate,btrim(p_evidence),auth.uid());
  return p_id;
end;
$$;

-- A new operating entry or reversal invalidates the cash certificate. Receipt
-- issuance edits are excluded. Releases consume the certificate by posting ID.
create function public.team_profit_cash_basis()
returns jsonb language sql stable set search_path='' as $$
  select jsonb_build_array(
    (select count(*) from public.team_collections),
    (select count(*) from public.team_payments),
    (select count(*) from public.team_financial_entries where kind='customer_refund'),
    (select count(*) from public.team_finance_reversals),
    (select count(*) from public.team_posted_finance_events),
    (select count(*) from public.team_posted_finance_reversals),
    (select count(*) from public.team_accepted_booking_prices)
  );
$$;

create function public.team_profit_cash_position()
returns jsonb language sql stable set search_path='' as $$
  with latest as (
    select * from public.team_profit_cash_attestations a order by a.approved_at desc,a.id desc limit 1
  ), unmapped as (
    select exists(select 1 from public.team_active_posted_entries e
      where e.kind in ('company_expense','profit_distribution') and not exists(
        select 1 from public.team_distribution_postings d where d.entry_id=e.id)) as pending
  ), payout_conflicts as (
    select exists(
      select 1 from public.team_distribution_postings d join public.team_active_posted_entries e on e.id=d.entry_id
      where d.source='approved_profit' and public.team_booking_release_state(
        d.query_id,public.team_posted_finance_state(d.query_id))->>'approval_status'<>'approved'
    ) or exists(
      select 1 from public.team_distribution_postings d join public.team_active_posted_entries e on e.id=d.entry_id
      where d.source='supplier_tcs' group by d.query_id
      having sum(e.amount)>(public.team_posted_finance_state(d.query_id)->>'supplier_tcs_recovered')::numeric
    ) as pending
  )
  select jsonb_build_object(
    'historical_spend_pending',u.pending,
    'payout_reconciliation_pending',conflicts.pending,
    'attestation_id',case when not u.pending and not conflicts.pending and a.cash_basis=public.team_profit_cash_basis()
      and (a.approved_at at time zone 'Asia/Kolkata')::date=(now() at time zone 'Asia/Kolkata')::date then a.id end,
    'cash_verified_remaining',case when not u.pending and not conflicts.pending and a.cash_basis=public.team_profit_cash_basis()
      and (a.approved_at at time zone 'Asia/Kolkata')::date=(now() at time zone 'Asia/Kolkata')::date then
        greatest(0,a.amount-coalesce((
          select sum(e.amount) from public.team_distribution_postings d join public.team_active_posted_entries e on e.id=d.entry_id
          where d.cash_attestation_id=a.id
        ),0)) end
  ) from unmapped u cross join payout_conflicts conflicts left join latest a on true;
$$;

create function public.attest_team_distribution_cash(p_id uuid,p_amount numeric,p_evidence text)
returns uuid language plpgsql security definer set search_path='' as $$
declare prior public.team_profit_cash_attestations;
begin
  perform public.require_team_finance_admin();
  perform public.lock_team_cash_posting();
  if p_id is null or p_amount is null or p_amount<0 or p_amount>999999999999.99 or p_amount<>round(p_amount,2) or
    p_evidence is null or length(btrim(p_evidence)) not between 1 and 160 then
    raise exception 'Enter the current cleared cash and unique bank reconciliation reference.' using errcode='22023';
  end if;
  select * into prior from public.team_profit_cash_attestations where id=p_id;
  if found then
    if (prior.amount,prior.evidence,prior.approved_by) is distinct from (p_amount,btrim(p_evidence),auth.uid()) then
      raise exception 'This cash attestation key has different details.' using errcode='23505';
    end if;
    return p_id;
  end if;
  if (public.team_profit_cash_position()->>'historical_spend_pending')::boolean then
    raise exception 'Unmapped historical payouts must be reconciled before a cash release.' using errcode='22023';
  end if;
  if (public.team_profit_cash_position()->>'payout_reconciliation_pending')::boolean then
    raise exception 'Reconcile prior payouts against the current approval or Company Corpus first.' using errcode='22023';
  end if;
  insert into public.team_profit_cash_attestations(id,amount,evidence,cash_basis,approved_by)
    values(p_id,p_amount,btrim(p_evidence),public.team_profit_cash_basis(),auth.uid());
  return p_id;
end;
$$;

create function public.team_booking_tcs_cash(p_query uuid)
returns jsonb language sql stable set search_path='' as $$
  with ledger as (select public.team_posted_finance_state(p_query) s), spent as (
    select coalesce(sum(e.amount),0) amount from public.team_distribution_postings d
    join public.team_active_posted_entries e on e.id=d.entry_id
    where d.query_id=p_query and d.source='supplier_tcs'
  )
  select jsonb_build_object(
    'recovered',coalesce((s->>'supplier_tcs_recovered')::numeric,0),
    'spent',spent.amount,
    'available',greatest(0,coalesce((s->>'supplier_tcs_recovered')::numeric,0)-spent.amount)
  ) from ledger cross join spent;
$$;

alter function public.record_team_financial_transaction(uuid,text,jsonb) rename to team_record_operating_transaction;
revoke all on function public.team_record_operating_transaction(uuid,text,jsonb) from public,anon,authenticated,service_role;

create function public.record_team_financial_transaction(p_id uuid,p_kind text,p_body jsonb)
returns uuid language plpgsql security definer set search_path='' as $$
declare
  prior public.team_finance_requests;
  booking uuid;
  released uuid;
  cash_attestation uuid;
  source_value text := p_body->>'source';
  party text := btrim(p_body->>'party');
  bank_ref text := nullif(btrim(p_body->>'reference'),'');
  amount_value numeric;
  paid_on date;
  available numeric;
  ledger jsonb;
  release jsonb;
  cash_position jsonb;
begin
  if p_kind is distinct from 'profit_distribution' and p_kind is distinct from 'company_expense' then
    return public.team_record_operating_transaction(p_id,p_kind,p_body);
  end if;
  perform public.require_team_finance_admin();
  perform public.lock_team_cash_posting();
  if p_id is null or jsonb_typeof(p_body) is distinct from 'object' or octet_length(p_body::text)>6000 then
    raise exception 'Invalid release entry.' using errcode='22023';
  end if;
  select * into prior from public.team_finance_requests where id=p_id;
  if found then
    if (prior.actor,prior.kind,prior.body) is distinct from (auth.uid(),p_kind,p_body) then
      raise exception 'The payout key already has different details.' using errcode='23505';
    end if;
    return p_id;
  end if;
  if coalesce(p_body->>'amount','') !~ '^[0-9]{1,12}(\.[0-9]{1,2})?$' or bank_ref is null or length(bank_ref)>160 or
    source_value is null or source_value not in ('approved_profit','supplier_tcs') or
    (p_kind='company_expense' and party is distinct from 'Company Corpus') or
    (p_kind='profit_distribution' and (source_value<>'approved_profit' or party is null or party not in ('Gideon','Sree','Subi'))) then
    raise exception 'Enter a valid fund, recipient, amount and bank reference.' using errcode='22023';
  end if;
  booking := (p_body->>'query_id')::uuid;
  amount_value := (p_body->>'amount')::numeric;
  paid_on := (p_body->>'date')::date;
  if amount_value<=0 or not coalesce(isfinite(paid_on),false) or
    paid_on>(now() at time zone 'Asia/Kolkata')::date then
    raise exception 'Record the positive amount and completed bank transaction date.' using errcode='22023';
  end if;
  if public.team_cash_reference_used(bank_ref) then
    raise exception 'This bank transaction is already recorded.' using errcode='23505';
  end if;
  perform 1 from public.team_queries q where q.id=booking and not q.is_test and
    (q.status='Confirmed' or (source_value='supplier_tcs' and q.status='Cancelled')) for share of q;
  if not found then raise exception 'Select an eligible business booking.' using errcode='22023'; end if;
  cash_position := public.team_profit_cash_position();
  cash_attestation := (cash_position->>'attestation_id')::uuid;
  if cash_attestation is null or (p_body->>'cash_attestation_id') is distinct from cash_attestation::text or
    amount_value>coalesce((cash_position->>'cash_verified_remaining')::numeric,0) then
    raise exception 'A current cash attestation with enough cleared cash is required.' using errcode='22023';
  end if;
  if source_value='approved_profit' then
    ledger := public.team_posted_finance_state(booking);
    release := public.team_booking_release_state(booking,ledger);
    released := (release->>'approval_id')::uuid;
    if released is null or (p_body->>'approval_id') is distinct from released::text then
      raise exception 'An up-to-date booking release approval is required.' using errcode='22023';
    end if;
    select (s->>'available')::numeric into available from jsonb_array_elements(release->'payouts') s where s->>'recipient'=party;
  else
    available := (public.team_booking_tcs_cash(booking)->>'available')::numeric;
  end if;
  if available is null or amount_value>available then
    raise exception 'The payment exceeds the selected fund balance.' using errcode='22023';
  end if;

  insert into public.team_finance_requests(id,actor,kind,body) values(p_id,auth.uid(),p_kind,p_body);
  insert into public.team_financial_entries(id,kind,query_id,counterparty,amount,transaction_date,transaction_reference)
    values(p_id,p_kind,booking,party,amount_value,paid_on,bank_ref);
  insert into public.team_distribution_postings(entry_id,query_id,approval_id,cash_attestation_id,source)
    values(p_id,booking,released,cash_attestation,source_value);
  return p_id;
end;
$$;

-- Preserve the prior operating-register contract. Attach approvals and
-- dashboard metrics to the same transaction and balance snapshot.
alter function public.get_team_finance_workspace() rename to team_operating_finance_workspace;
revoke all on function public.team_operating_finance_workspace() from public,anon,authenticated,service_role;

create function public.get_team_finance_workspace()
returns jsonb language plpgsql stable security definer set search_path='' as $$
declare
  operating jsonb;
  metrics jsonb;
begin
  perform public.require_team_finance_admin();
  operating := public.team_operating_finance_workspace();
  with bookings as (
    select b, (b->>'query_id')::uuid as id,b->>'status' as status,b->>'booked_by' as booked_by,
      b->>'booking_month' as month,not coalesce((b->>'is_personal')::boolean,false) as business,
      (b->>'sales_before_tax')::numeric as sales,
      coalesce((b->>'refunded')::numeric,0) as refunds,
      (b->>'received')::numeric as received,b->'ledger' as ledger,
      public.team_booking_release_state((b->>'query_id')::uuid,b->'ledger') release
    from jsonb_array_elements(operating->'bookings') b
  ), performance as (
    select month,booked_by,grouping(booked_by)=1 as team,count(*) as bookings,
      case when count(*)=count(sales) then coalesce(sum(sales),0) end as sales,
      case when count(*)=count(release->>'projected_profit') then coalesce(sum((release->>'projected_profit')::numeric),0) end as projected_profit,
      case when count(*)=count(release->>'actual_distributable') then
        coalesce(sum((release->>'actual_distributable')::numeric),0) end as actual_profit,
      count(release->>'approval_id') as reconciled_bookings,
      coalesce(sum((release->>'distributed')::numeric),0) as distributed,
      case when count(*)=count(release->>'actual_distributable') and count(*)=count(sales) and sum(sales)>0
        then round(sum((release->>'actual_distributable')::numeric)/sum(sales)*100,2) end as margin
    from bookings where status='Confirmed' and business
    group by grouping sets ((month,booked_by),(month),(booked_by),())
    having grouping(month)=1 or month is not null
  ), approval_payouts as (
    select p from bookings b cross join lateral jsonb_array_elements(b.release->'payouts') p
  ), active_payouts as (
    select e.* from public.team_active_posted_entries e where e.kind in ('profit_distribution','company_expense')
  ), funds as (
    select r.recipient,r.pct as percentage,
      case when exists(select 1 from approval_payouts) or not exists(select 1 from bookings where status='Confirmed' and business)
        then coalesce((select sum((p->>'allocated')::numeric) from approval_payouts where p->>'recipient'=r.recipient),0) end as allocated,
      coalesce((select sum(e.amount) from active_payouts e where e.counterparty=r.recipient and
        exists(select 1 from public.team_distribution_postings d where d.entry_id=e.id and d.source='approved_profit')),0) as used,
      case when exists(select 1 from approval_payouts) or not exists(select 1 from bookings where status='Confirmed' and business)
        then coalesce((select sum((p->>'available')::numeric) from approval_payouts where p->>'recipient'=r.recipient),0) end as available
    from (values ('Company Corpus',40),('Gideon',20),('Sree',20),('Subi',20)) r(recipient,pct)
  ), corpus as (
    select coalesce(sum((ledger->>'supplier_tcs_invoiced')::numeric-(ledger->>'supplier_tcs_verified')::numeric),0) as tcs_invoiced_pending,
      coalesce(sum((ledger->>'supplier_tcs_verified')::numeric-(ledger->>'supplier_tcs_utilized')::numeric-(ledger->>'supplier_tcs_recovered')::numeric),0) as tcs_tax_asset,
      coalesce(sum((ledger->>'supplier_tcs_utilized')::numeric),0) as tcs_utilized,
      coalesce(sum((ledger->>'supplier_tcs_recovered')::numeric),0) as tcs_recovered
    from bookings
  ), projections as (
    select
      case when count(*) filter(where status='Confirmed')=count(ledger->>'gst_assessed') filter(where status='Confirmed')
        then coalesce(sum(greatest(0,(ledger->>'gst_assessed')::numeric-(ledger->>'gst_remitted')::numeric-
          (ledger->>'gst_itc_utilized')::numeric)) filter(where status='Confirmed'),0) end as gst_outstanding,
      case when count(*) filter(where status='Confirmed')=count(ledger->>'tcs_assessed') filter(where status='Confirmed')
        then coalesce(sum(greatest(0,(ledger->>'tcs_assessed')::numeric-(ledger->>'tcs_remitted')::numeric))
          filter(where status='Confirmed'),0) end as tcs_outstanding,
      coalesce(sum(received-refunds),0) as net_collected
    from bookings
  ), cash as (select public.team_profit_cash_position() as position)
  select jsonb_build_object(
    'bookings',coalesce((select jsonb_agg(b.b||jsonb_build_object('release',b.release,
      'tcs_cash',public.team_booking_tcs_cash(b.id),
      'ledger',public.team_profit_review_ledger(b.id,b.ledger)) order by b.b->>'booking_date',b.id) from bookings b),'[]'::jsonb),
    'performance',coalesce((select jsonb_agg(p) from performance p),'[]'::jsonb),
    'entries',coalesce((select jsonb_agg(e||jsonb_build_object('source',d.source,'approval_id',d.approval_id)
      order by ordinality) from jsonb_array_elements(operating->'entries') with ordinality entries(e,ordinality)
      left join public.team_distribution_postings d on d.entry_id=(entries.e->>'id')::uuid),'[]'::jsonb),
    'allocations',coalesce((select jsonb_agg(f) from funds f),'[]'::jsonb),
    'summary',(operating->'summary')||to_jsonb(projections),
    'corpus',(select to_jsonb(c)||cash.position||jsonb_build_object(
      'profit_funded',f.allocated,'profit_spent',f.used,'profit_available',
        case when (cash.position->>'historical_spend_pending')::boolean then null else f.available end,
      'tcs_spent',spent.amount,'tcs_cash_available',greatest(0,c.tcs_recovered-spent.amount)
    ) from corpus c cross join cash join funds f on f.recipient='Company Corpus'
      cross join (select coalesce(sum(e.amount),0) amount from active_payouts e
        join public.team_distribution_postings d on d.entry_id=e.id where d.source='supplier_tcs') spent)
  ) into metrics from projections;
  return operating||metrics;
end;
$$;

create function public.get_team_booking_profit_release(p_query_id uuid)
returns jsonb language plpgsql stable security definer set search_path='' as $$
declare ledger jsonb;
begin
  perform public.require_team_finance_admin();
  ledger := public.team_posted_finance_state(p_query_id);
  if ledger is null then return null; end if;
  return public.team_booking_release_state(p_query_id,ledger);
end;
$$;

revoke all on function public.team_calculate_profit_candidate(jsonb,numeric),
 public.team_split_approved_profit(numeric),public.team_profit_review_ledger(uuid,jsonb),public.team_profit_release_basis(jsonb),public.team_booking_release_state(uuid,jsonb),
 public.team_profit_cash_basis(),public.team_profit_cash_position(),public.team_booking_tcs_cash(uuid)
 from public,anon,authenticated,service_role;
revoke all on function public.approve_team_profit_release(uuid,uuid,numeric,numeric,text,jsonb),
 public.attest_team_distribution_cash(uuid,numeric,text),
 public.record_team_financial_transaction(uuid,text,jsonb),public.get_team_finance_workspace(),
 public.get_team_booking_profit_release(uuid)
 from public,anon,authenticated,service_role;
grant execute on function public.approve_team_profit_release(uuid,uuid,numeric,numeric,text,jsonb),
 public.attest_team_distribution_cash(uuid,numeric,text),
 public.record_team_financial_transaction(uuid,text,jsonb),public.get_team_finance_workspace(),
 public.get_team_booking_profit_release(uuid) to authenticated;

commit;
