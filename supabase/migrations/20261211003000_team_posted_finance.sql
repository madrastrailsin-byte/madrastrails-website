begin;

-- Compatibility bridge for the live baseline. Receipt issuance, numbering,
-- collection snapshots and the enquiry sequence retain their existing contracts.
create table if not exists public.team_financial_reference_counters (
  series text not null check (series in ('enquiry', 'CR', 'VP', 'EX', 'PD', 'RF')),
  reference_year integer not null check (reference_year between 1 and 9999),
  last_number bigint not null check (last_number > 0),
  primary key (series, reference_year)
);

alter table public.team_financial_reference_counters enable row level security;
revoke all on public.team_financial_reference_counters from public, anon, authenticated, service_role;

create or replace function public.allocate_team_financial_reference(p_series text, p_issued_at timestamptz)
returns text
language plpgsql
set search_path = ''
as $$
declare
  v_year integer := extract(year from p_issued_at at time zone 'Asia/Kolkata')::integer;
  v_number text;
begin
  -- The counter row serializes concurrent allocations in this series and year.
  insert into public.team_financial_reference_counters (series, reference_year, last_number)
  values (p_series, v_year, 1)
  on conflict (series, reference_year) do update
    set last_number = public.team_financial_reference_counters.last_number + 1
  returning last_number::text into v_number;

  return (case when p_series = 'enquiry' then 'MT-' else 'MT-' || p_series || '-' end)
    || lpad(v_year::text, 4, '0') || '-' || lpad(v_number, greatest(4, length(v_number)), '0');
end;
$$;

revoke all on function public.allocate_team_financial_reference(text, timestamptz)
  from public, anon, authenticated, service_role;

-- Internal ledger reference, independent of the bank transaction or invoice reference.
alter table public.team_payments add column if not exists payment_reference text unique;

create or replace function public.assign_team_vendor_payment_reference()
returns trigger
language plpgsql security definer
set search_path = ''
as $$
begin
  if tg_op = 'INSERT' then
    new.payment_reference := public.allocate_team_financial_reference('VP', clock_timestamp());
  elsif new.payment_reference is distinct from old.payment_reference then
    raise exception 'Vendor payment reference cannot be changed';
  end if;
  return new;
end;
$$;

drop trigger if exists assign_team_vendor_payment_reference on public.team_payments;
create trigger assign_team_vendor_payment_reference
before insert or update of payment_reference on public.team_payments
for each row execute function public.assign_team_vendor_payment_reference();

-- These transaction types have no existing live ledger. Start an empty admin-only ledger.
create table if not exists public.team_financial_entries (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('company_expense', 'profit_distribution', 'customer_refund')),
  reference text not null unique,
  query_id uuid references public.team_queries(id),
  counterparty text not null check (length(btrim(counterparty)) > 0),
  amount numeric not null check (amount > 0 and amount < 'Infinity'::numeric and amount = round(amount, 2)),
  transaction_date date not null,
  transaction_reference text,
  recorded_at timestamptz not null,
  recorded_by uuid not null,
  check (kind <> 'customer_refund' or query_id is not null)
);

alter table public.team_financial_entries enable row level security;
revoke all on public.team_financial_entries from public, anon, authenticated, service_role;
grant select on public.team_financial_entries to authenticated;
drop policy if exists team_financial_entries_admin_read on public.team_financial_entries;
create policy team_financial_entries_admin_read on public.team_financial_entries
  for select to authenticated using ((select public.is_team_admin()));
drop policy if exists team_financial_entries_admin_insert on public.team_financial_entries;
create policy team_financial_entries_admin_insert on public.team_financial_entries
  for insert to authenticated with check (
    (select public.is_team_admin()) and recorded_by = (select auth.uid())
  );

create or replace function public.assign_team_financial_entry_reference()
returns trigger
language plpgsql security definer
set search_path = ''
as $$
begin
  if public.is_team_admin() is distinct from true then
    raise exception 'Admin access required';
  end if;

  new.recorded_at := clock_timestamp();
  new.recorded_by := auth.uid();
  new.reference := public.allocate_team_financial_reference(
    case new.kind
      when 'company_expense' then 'EX'
      when 'profit_distribution' then 'PD'
      when 'customer_refund' then 'RF'
    end,
    new.recorded_at
  );
  return new;
end;
$$;

drop trigger if exists assign_team_financial_entry_reference on public.team_financial_entries;
create trigger assign_team_financial_entry_reference
before insert on public.team_financial_entries
for each row execute function public.assign_team_financial_entry_reference();

revoke all on function public.assign_team_vendor_payment_reference() from public, anon, authenticated, service_role;
revoke all on function public.assign_team_financial_entry_reference() from public, anon, authenticated, service_role;



-- Reserve references already present in immutable voucher/receipt archives too.
insert into public.team_financial_reference_counters(series,reference_year,last_number)
select split_part(doc_ref,'-',2),split_part(doc_ref,'-',3)::integer,max(split_part(doc_ref,'-',4)::bigint)
from (select payment_reference as doc_ref from public.team_payments
  union all select reference from public.team_financial_entries
  union all select document_reference from public.team_audit_documents) existing
where doc_ref ~ '^MT-(VP|EX|PD|RF)-[0-9]{4}-[0-9]*[1-9][0-9]*$'
group by split_part(doc_ref,'-',2),split_part(doc_ref,'-',3)
on conflict(series,reference_year) do update set last_number=greatest(
  public.team_financial_reference_counters.last_number,excluded.last_number);
create table if not exists public.team_finance_requests (
  id uuid primary key,
  actor uuid not null,
  kind text not null,
  body jsonb not null
);
alter table public.team_finance_requests enable row level security;
revoke all on public.team_finance_requests from public, anon, authenticated, service_role;

create table if not exists public.team_finance_reversals (
  kind text not null check (kind in ('collection','vendor_payment','entry')),
  transaction_id uuid not null,
  reason text not null check (length(btrim(reason)) between 1 and 500),
  recorded_by uuid not null,
  recorded_at timestamptz not null default clock_timestamp(),
  primary key (kind,transaction_id)
);
alter table public.team_finance_reversals enable row level security;
revoke all on public.team_finance_reversals from public, anon, authenticated, service_role;
grant select on public.team_finance_reversals to authenticated;
drop policy if exists team_finance_reversals_admin_read on public.team_finance_reversals;
create policy team_finance_reversals_admin_read on public.team_finance_reversals for select to authenticated
using ((select public.is_team_admin()));

create or replace function public.require_team_finance_admin()
returns void language plpgsql stable set search_path='' as $$
begin
  if public.is_team_admin() is distinct from true then
    raise exception 'Administrator access required.' using errcode='42501';
  end if;
end;
$$;


-- Disable obsolete checks which required a mutable finance row for collections.
-- All authenticated posting goes through the RPCs below. The deployed receipt
-- RPC remains able to update only its number, snapshot and issuance timestamp.
drop trigger if exists check_team_collection_booking on public.team_collections;
drop trigger if exists check_team_payment_booking on public.team_payments;
revoke insert, update, delete on public.team_collections, public.team_payments,
  public.team_financial_entries, public.team_booking_finance from authenticated;

alter table public.team_payments drop constraint if exists team_payments_query_id_fkey;
alter table public.team_payments add constraint team_payments_query_id_fkey
  foreign key(query_id) references public.team_queries(id) on delete restrict;

create function public.team_booking_finance(payment public.team_payments)
returns setof public.team_booking_finance rows 1 language sql stable set search_path='' as $$
  select b.* from public.team_booking_finance b where b.query_id=payment.query_id;
$$;
revoke all on function public.team_booking_finance(public.team_payments) from public,anon;
grant execute on function public.team_booking_finance(public.team_payments) to authenticated;

create table public.team_posted_finance_events (
  id uuid primary key,
  query_id uuid not null references public.team_queries(id) on delete restrict,
  kind text not null check(kind in ('supplier_invoice','supplier_complete','supplier_allocation','supplier_refund',
    'customer_obligation','gst_assessment','tcs_assessment','gst_remittance','tcs_remittance','itc_utilization',
    'itc_recovery','supplier_tcs_verified','supplier_tcs_utilized','supplier_tcs_recovered',
    'expense_obligation','expense_payment')),
  amount numeric(14,2),
  event_date date not null,
  reference text not null check (length(btrim(reference)) between 1 and 160),
  detail jsonb not null,
  actor uuid not null,
  posted_at timestamptz not null default clock_timestamp()
);
create index team_posted_events_lookup on public.team_posted_finance_events(query_id,kind);
create table public.team_posted_finance_reversals (
  event_id uuid primary key references public.team_posted_finance_events(id) on delete restrict,
  reason text not null check(length(btrim(reason)) between 1 and 500),
  actor uuid not null,
  posted_at timestamptz not null default clock_timestamp()
);
alter table public.team_posted_finance_events enable row level security;
alter table public.team_posted_finance_reversals enable row level security;
revoke all on public.team_posted_finance_events, public.team_posted_finance_reversals from public,anon,authenticated,service_role;

create view public.team_active_posted_finance_events as
select e.* from public.team_posted_finance_events e where not exists
  (select 1 from public.team_posted_finance_reversals r where r.event_id=e.id);

create view public.team_active_posted_collections as
select c.* from public.team_collections c where not exists
  (select 1 from public.team_finance_reversals r where r.kind='collection' and r.transaction_id=c.id);

create view public.team_active_posted_payments as
select p.* from public.team_payments p where not exists
  (select 1 from public.team_finance_reversals r where r.kind='vendor_payment' and r.transaction_id=p.id);

create view public.team_active_posted_entries as
select e.* from public.team_financial_entries e where not exists
  (select 1 from public.team_finance_reversals r where r.kind='entry' and r.transaction_id=e.id);

revoke all on public.team_active_posted_finance_events,public.team_active_posted_collections,
 public.team_active_posted_payments,public.team_active_posted_entries from public,anon,authenticated,service_role;

create function public.lock_team_cash_posting()
returns void language plpgsql set search_path='' as $$
begin
  if current_setting('transaction_isolation') <> 'read committed' then
    raise exception 'Retry at read committed isolation.' using errcode='25001';
  end if;
  perform pg_advisory_xact_lock(475921,2);
end;
$$;

-- External cash references are checked across the original ledgers and new
-- cash events under the same lock. Historical duplicates remain readable.
create function public.team_cash_reference_used(p_reference text)
returns boolean language sql stable set search_path='' as $$
  select exists (select 1 from public.team_collections c where lower(btrim(c.transaction_reference))=lower(btrim(p_reference)))
    or exists (select 1 from public.team_payments p where lower(btrim(p.transaction_reference))=lower(btrim(p_reference)))
    or exists (select 1 from public.team_financial_entries e where lower(btrim(e.transaction_reference))=lower(btrim(p_reference)))
    or exists (select 1 from public.team_posted_finance_events e where
      e.kind in ('supplier_refund','gst_remittance','tcs_remittance','itc_recovery','supplier_tcs_recovered','expense_payment')
      and lower(btrim(e.detail->>'cash_key'))=lower(btrim(p_reference)));
$$;

create function public.team_posted_finance_state(p_query uuid)
returns jsonb language sql stable set search_path='' as $$
  with events as (
    select * from public.team_active_posted_finance_events where query_id=p_query
  ), totals as (
    select kind, sum(amount) as amount, count(*) as entries from events group by kind
  ), values_by_kind as (
    select coalesce(jsonb_object_agg(kind,amount),'{}'::jsonb) as v from totals
  ), invoices as (
    select i.*, coalesce(a.paid,0) as invoice_paid
    from events i left join (
      select detail->>'invoice_id' as id, sum(amount) as paid from events
      where kind='supplier_allocation' group by detail->>'invoice_id'
    ) a on a.id=i.id::text where i.kind='supplier_invoice'
  ), coverage as (
    select exists(select 1 from events c where c.kind='supplier_complete' and
      c.detail->'invoice_ids'=coalesce((select jsonb_agg(id order by id) from invoices),'[]'::jsonb)) complete
  ), cash as (
    select
      coalesce((select sum(amount) from public.team_active_posted_collections where query_id=p_query),0) collected,
      coalesce((select sum(amount) from public.team_active_posted_entries where query_id=p_query and kind='customer_refund'),0) refunded,
      coalesce((select sum(amount) from public.team_active_posted_payments where query_id=p_query),0) vendor_paid
  )
  select jsonb_build_object(
    'query_id',q.id,
    'customer_payable',coalesce((a.price->>'totalWithFlights')::numeric,b.customer_payable,(v->>'customer_obligation')::numeric),
    'sales_before_tax',coalesce((a.price->>'landBeforeTax')::numeric+(a.price->>'flightsBeforeTax')::numeric,b.sales_before_tax),
    'price_source',case when a.id is not null then 'accepted' when b.customer_payable is not null then 'historical'
      when v ? 'customer_obligation' then 'verified_historical' end,
    'collected',cash.collected,'refunded',cash.refunded,
    'supplier_paid',cash.vendor_paid-coalesce((v->>'supplier_refund')::numeric,0),
    'supplier_unallocated',cash.vendor_paid-coalesce((v->>'supplier_refund')::numeric,0)-coalesce((v->>'supplier_allocation')::numeric,0),
    'supplier_complete',coverage.complete,
    'supplier_payable',case when coverage.complete
      then coalesce((select sum(amount) from invoices),0) end,
    'supplier_outstanding',case when coverage.complete
      then coalesce((select sum(greatest(amount-invoice_paid,0)) from invoices),0) end,
    'supplier_invoices',coalesce((select jsonb_agg(jsonb_build_object(
      'id',id,'reference',reference,'supplier',detail->>'supplier','amount',amount,'paid',invoice_paid,
      'gst',detail->'gst','itc',detail->'itc','tcs',detail->'tcs','eligibility',detail->>'eligibility'
    ) order by event_date,id) from invoices),'[]'::jsonb),
    'gst_assessed',coalesce((v->>'gst_assessment')::numeric,(a.price->>'gst')::numeric,b.gst_amount),
    'tcs_assessed',coalesce((v->>'tcs_assessment')::numeric,(a.price->>'tcs')::numeric,b.tcs_amount),
    'gst_remitted',coalesce((v->>'gst_remittance')::numeric,0),
    'tcs_remitted',coalesce((v->>'tcs_remittance')::numeric,0),
    'gst_itc_eligible',coalesce((select sum((detail->>'itc')::numeric) from invoices),0),
    'gst_itc_pending_invoices',(select count(*) from invoices where detail->>'eligibility'='pending'),
    'gst_itc_utilized',coalesce((v->>'itc_utilization')::numeric,0),
    'gst_itc_recovered',coalesce((v->>'itc_recovery')::numeric,0),
    'supplier_tcs_invoiced',coalesce((select sum((detail->>'tcs')::numeric) from invoices),0),
    'supplier_tcs_verified',coalesce((v->>'supplier_tcs_verified')::numeric,0),
    'supplier_tcs_utilized',coalesce((v->>'supplier_tcs_utilized')::numeric,0),
    'supplier_tcs_recovered',coalesce((v->>'supplier_tcs_recovered')::numeric,0),
    'direct_expenses_due',(v->>'expense_obligation')::numeric,
    'direct_expenses_paid',coalesce((v->>'expense_payment')::numeric,0)
  )
  from public.team_queries q
  left join public.team_booking_finance b on b.query_id=q.id
  left join lateral (select p.id,p.price from public.team_accepted_booking_prices p
    where p.query_id=q.id order by p.revision desc limit 1) a on true
  cross join values_by_kind cross join coverage cross join cash where q.id=p_query and not q.is_test;
$$;

create function public.assert_team_posted_finance(p_query uuid)
returns void language plpgsql set search_path='' as $$
declare s jsonb := public.team_posted_finance_state(p_query);
begin
  -- Any allocation must refer to active rows on this booking. A payment can
  -- settle multiple invoices, and an invoice can be settled in installments.
  if exists (
    select 1 from public.team_active_posted_finance_events e
    left join public.team_active_posted_payments p on p.id::text=e.detail->>'payment_id' and p.query_id=e.query_id
    left join public.team_active_posted_finance_events i on i.id::text=e.detail->>'invoice_id'
      and i.query_id=e.query_id and i.kind='supplier_invoice'
    where e.query_id=p_query and ((e.kind='supplier_allocation' and (p.id is null or i.id is null))
      or (e.kind='supplier_refund' and p.id is null))
  ) or exists (
    select 1 from public.team_active_posted_payments p join public.team_active_posted_finance_events e
      on e.detail->>'payment_id'=p.id::text and e.query_id=p.query_id and e.kind in ('supplier_allocation','supplier_refund')
    where p.query_id=p_query group by p.id,p.amount having sum(e.amount)>p.amount
  ) or exists (
    select 1 from jsonb_array_elements(s->'supplier_invoices') i where (i->>'paid')::numeric>(i->>'amount')::numeric
  ) then
    raise exception 'Review the linked payment, invoice or advance before posting or reversing.' using errcode='22023';
  end if;

  if (s->>'refunded')::numeric>(s->>'collected')::numeric or
    (s->>'gst_itc_utilized')::numeric+(s->>'gst_itc_recovered')::numeric>(s->>'gst_itc_eligible')::numeric or
    (s->>'gst_itc_utilized')::numeric>coalesce((s->>'gst_assessed')::numeric,0) or
    (s->>'supplier_tcs_verified')::numeric>(s->>'supplier_tcs_invoiced')::numeric or
    (s->>'supplier_tcs_utilized')::numeric+(s->>'supplier_tcs_recovered')::numeric>(s->>'supplier_tcs_verified')::numeric
  then
    raise exception 'The adjustment exceeds the verified cash or tax credit balance.' using errcode='22023';
  end if;
end;
$$;

create function public.record_team_posted_finance_event(p_id uuid,p_query uuid,p_kind text,p_body jsonb)
returns uuid language plpgsql security definer set search_path='' as $$
declare
  prior public.team_finance_requests;
  value numeric;
  reference_value text := nullif(btrim(p_body->>'reference'),'');
  date_value date;
  cash_key text := nullif(btrim(p_body->>'cash_key'),'');
  gst numeric;
  itc numeric;
  tcs numeric;
  eligibility text := p_body->>'eligibility';
  original public.team_booking_finance;
  recorded_detail jsonb := p_body;
begin
  perform public.require_team_finance_admin();
  perform public.lock_team_cash_posting();
  if p_id is null or p_query is null or p_kind is null or jsonb_typeof(p_body) is distinct from 'object' or
    octet_length(p_body::text)>6000 or p_kind not in ('supplier_invoice','supplier_complete','supplier_allocation','supplier_refund',
    'customer_obligation','gst_assessment','tcs_assessment','gst_remittance','tcs_remittance','itc_utilization',
    'itc_recovery','supplier_tcs_verified','supplier_tcs_utilized','supplier_tcs_recovered','expense_obligation','expense_payment')
  then raise exception 'Invalid reconciliation event.' using errcode='22023'; end if;
  select * into prior from public.team_finance_requests where id=p_id;
  if found then
    if (prior.actor,prior.kind,prior.body) is distinct from (auth.uid(),'reconcile:'||p_kind,
        jsonb_build_object('query_id',p_query,'input',p_body)) then
      raise exception 'The event key already has different details.' using errcode='23505';
    end if;
    return p_id;
  end if;
  if not exists(select 1 from public.team_queries q where q.id=p_query and not q.is_test and q.status in ('Confirmed','Cancelled'))
    or reference_value is null or length(reference_value)>160 or p_body->>'date' is null then
    raise exception 'A booking, evidence reference and posting date are required.' using errcode='22023';
  end if;
  date_value := (p_body->>'date')::date;
  if not isfinite(date_value) or date_value>(now() at time zone 'Asia/Kolkata')::date then
    raise exception 'Enter a valid posting date.' using errcode='22023';
  end if;
  if p_kind<>'supplier_complete' then
    if coalesce(p_body->>'amount','') !~ '^[0-9]{1,12}(\.[0-9]{1,2})?$' then
      raise exception 'Enter a valid amount to two decimal places.' using errcode='22023';
    end if;
    value := (p_body->>'amount')::numeric;
    if value=0 and p_kind not in ('customer_obligation','gst_assessment','tcs_assessment','expense_obligation') then
      raise exception 'Enter a positive amount.' using errcode='22023';
    end if;
  end if;
  if p_kind in ('gst_assessment','tcs_assessment','supplier_complete','customer_obligation','expense_obligation')
    and exists(select 1 from public.team_active_posted_finance_events e where e.query_id=p_query and e.kind=p_kind)
  then raise exception 'Reverse the prior evidence before replacing this entry.' using errcode='23505'; end if;
  if exists(select 1 from public.team_active_posted_finance_events e
    where e.query_id=p_query and e.kind=p_kind and lower(btrim(e.reference))=lower(reference_value)) then
    raise exception 'This evidence has already been recorded.' using errcode='23505';
  end if;

  if p_kind='customer_obligation' then
    select * into original from public.team_booking_finance where query_id=p_query;
    if original.customer_payable is not null or exists(select 1 from public.team_accepted_booking_prices where query_id=p_query) then
      raise exception 'The original booked customer payable is already recorded.' using errcode='22023';
    end if;
  end if;
  if p_kind='tcs_assessment' and value>0 and exists(
    select 1 from public.team_queries where id=p_query and trip_type='domestic'
  ) then raise exception 'Domestic bookings cannot add overseas tour TCS.' using errcode='22023'; end if;

  if p_kind='supplier_invoice' then
    if nullif(btrim(p_body->>'supplier'),'') is null or length(p_body->>'supplier')>200 or
      coalesce(p_body->>'gst','') !~ '^[0-9]{1,12}(\.[0-9]{1,2})?$' or
      coalesce(p_body->>'itc','') !~ '^[0-9]{1,12}(\.[0-9]{1,2})?$' or
      coalesce(p_body->>'tcs','') !~ '^[0-9]{1,12}(\.[0-9]{1,2})?$' or
      eligibility is null or eligibility not in ('full','partial','ineligible','pending') then
      raise exception 'Supply the verified invoice, gross amount and tax breakdown.' using errcode='22023';
    end if;
    gst := (p_body->>'gst')::numeric; itc := (p_body->>'itc')::numeric; tcs := (p_body->>'tcs')::numeric;
    if gst+tcs>value or itc>gst or (eligibility='partial' and (itc<=0 or itc>=gst)) or
      (eligibility='full' and itc<>gst) or (eligibility in ('ineligible','pending') and itc<>0) then
      raise exception 'The supplier GST ITC or TCS breakdown does not reconcile.' using errcode='22023';
    end if;
  end if;
  if p_kind in ('supplier_refund','gst_remittance','tcs_remittance','itc_recovery','supplier_tcs_recovered','expense_payment') then
    if cash_key is null or length(cash_key)>160 then
      raise exception 'Record the unique cash movement reference.' using errcode='22023';
    end if;
    if public.team_cash_reference_used(cash_key) then
      raise exception 'This cash movement is already recorded.' using errcode='23505';
    end if;
  end if;
  if p_kind in ('gst_remittance','tcs_remittance','itc_utilization') and
    (public.team_posted_finance_state(p_query)->>(case when p_kind='tcs_remittance' then 'tcs_assessed' else 'gst_assessed' end)) is null
  then raise exception 'Record the statutory assessment before its settlement.' using errcode='22023'; end if;

  if p_kind='supplier_complete' then
    recorded_detail := recorded_detail || jsonb_build_object('invoice_ids', coalesce((
      select jsonb_agg(e.id order by e.id) from public.team_active_posted_finance_events e
      where e.query_id=p_query and e.kind='supplier_invoice'
    ),'[]'::jsonb));
  end if;
  insert into public.team_finance_requests(id,actor,kind,body)
    values(p_id,auth.uid(),'reconcile:'||p_kind,jsonb_build_object('query_id',p_query,'input',p_body));
  insert into public.team_posted_finance_events(id,query_id,kind,amount,event_date,reference,detail,actor)
    values(p_id,p_query,p_kind,value,date_value,reference_value,recorded_detail,auth.uid());
  perform public.assert_team_posted_finance(p_query);
  return p_id;
end;
$$;

create function public.reverse_team_posted_finance_event(p_id uuid,p_reason text)
returns void language plpgsql security definer set search_path='' as $$
declare booking uuid;
begin
  perform public.require_team_finance_admin();
  perform public.lock_team_cash_posting();
  select query_id into booking from public.team_posted_finance_events where id=p_id;
  if booking is null or p_reason is null or length(btrim(p_reason)) not between 1 and 500 then
    raise exception 'Select an existing posting and explain the reversal.' using errcode='22023';
  end if;
  if exists (select 1 from public.team_posted_finance_reversals where event_id=p_id and reason=btrim(p_reason)) then
    return;
  end if;
  insert into public.team_posted_finance_reversals(event_id,reason,actor) values(p_id,btrim(p_reason),auth.uid());
  perform public.assert_team_posted_finance(booking);
end;
$$;

create or replace function public.record_team_financial_transaction(p_id uuid,p_kind text,p_body jsonb)
returns uuid language plpgsql security definer set search_path='' as $$
declare
  prior public.team_finance_requests;
  legacy public.team_collections;
  booking uuid;
  paid_on date;
  amount_value numeric;
  ref text := nullif(btrim(p_body->>'reference'),'');
  mode_value text := p_body->>'mode';
  bank text := btrim(p_body->>'account');
  party text := btrim(p_body->>'party');
  purpose_value text := nullif(btrim(p_body->>'purpose'),'');
  gst numeric;
  tcs numeric;
begin
  perform public.require_team_finance_admin();
  perform public.lock_team_cash_posting();
  if p_id is null or p_kind is null or jsonb_typeof(p_body) is distinct from 'object' or octet_length(p_body::text)>8000 then
    raise exception 'Invalid financial transaction.' using errcode='22023';
  end if;
  select * into prior from public.team_finance_requests where id=p_id;
  if found then
    if (prior.actor,prior.kind,prior.body) is distinct from (auth.uid(),p_kind,p_body) then
      raise exception 'The transaction key already has different details.' using errcode='23505';
    end if;
    return p_id;
  end if;
  if p_kind in ('company_expense','profit_distribution') then
    raise exception 'Approved distribution and company fund balances are pending reconciliation.' using errcode='22023';
  end if;
  if p_kind not in ('collection','vendor_payment','customer_refund') or
    coalesce(p_body->>'amount','') !~ '^[0-9]{1,12}(\.[0-9]{1,2})?$' or
    party is null or length(party) not between 1 and 200 or length(purpose_value)>500 then
    raise exception 'Check the transaction details.' using errcode='22023';
  end if;
  booking := (p_body->>'query_id')::uuid;
  paid_on := (p_body->>'date')::date;
  amount_value := (p_body->>'amount')::numeric;
  if p_kind='collection' then
    select * into legacy from public.team_collections where id=p_id;
    if found then
      if (legacy.query_id,legacy.payment_date,legacy.amount,legacy.payment_mode,legacy.payer_name,
          legacy.received_into,legacy.transaction_reference,legacy.purpose) is distinct from
        (booking,paid_on,amount_value,mode_value,party,bank,ref,purpose_value) then
        raise exception 'This collection ID already has different details.' using errcode='23505';
      end if;
      return p_id;
    end if;
  end if;
  if amount_value<=0 or not coalesce(isfinite(paid_on),false) or ref is null or length(ref)>160 then
    raise exception 'A positive amount, date and unique transaction reference are required.' using errcode='22023';
  end if;
  if public.team_cash_reference_used(ref) then
    raise exception 'This transaction reference is already recorded.' using errcode='23505';
  end if;
  if not exists(select 1 from public.team_queries q where q.id=booking and not q.is_test and
    (q.status='Confirmed' or (p_kind='collection' and q.status in ('Draft','Shared')) or
      (p_kind='customer_refund' and q.status in ('Draft','Shared','Cancelled')))) then
    raise exception 'Select an eligible booking.' using errcode='22023';
  end if;
  if p_kind in ('collection','vendor_payment') and
    (mode_value is null or mode_value not in ('Bank Transfer','UPI','Card','Cash') or nullif(bank,'') is null or length(bank)>200)
  then raise exception 'Select the payment mode and account.' using errcode='22023'; end if;

  insert into public.team_finance_requests(id,actor,kind,body) values(p_id,auth.uid(),p_kind,p_body);
  if p_kind='collection' then
    if (nullif(p_body->>'gst','') is not null and p_body->>'gst' !~ '^[0-9]{1,12}(\.[0-9]{1,2})?$') or
       (nullif(p_body->>'tcs','') is not null and p_body->>'tcs' !~ '^[0-9]{1,12}(\.[0-9]{1,2})?$') then
      raise exception 'Check the receipt GST and TCS breakdown.' using errcode='22023';
    end if;
    gst := nullif(p_body->>'gst','')::numeric;
    tcs := nullif(p_body->>'tcs','')::numeric;
    if coalesce(gst,0)+coalesce(tcs,0)>amount_value or (tcs>0 and
      exists(select 1 from public.team_queries where id=booking and trip_type='domestic')) then
      raise exception 'Tax amounts must reconcile to the receipt and trip classification.' using errcode='22023';
    end if;
    insert into public.team_collections(id,query_id,payment_date,amount,payment_mode,payer_name,received_into,
      transaction_reference,purpose,gst_collected,tcs_collected)
      values(p_id,booking,paid_on,amount_value,mode_value,party,bank,ref,purpose_value,gst,tcs);
  elsif p_kind='vendor_payment' then
    insert into public.team_payments(id,query_id,payment_date,amount,payment_mode,vendor_name,paid_from,
      transaction_reference,invoice_reference,purpose)
      values(p_id,booking,paid_on,amount_value,mode_value,party,bank,ref,
        left(nullif(btrim(p_body->>'invoice'),''),160),purpose_value);
  else
    insert into public.team_financial_entries(id,kind,query_id,counterparty,amount,transaction_date,transaction_reference)
      values(p_id,p_kind,booking,party,amount_value,paid_on,ref);
  end if;
  perform public.assert_team_posted_finance(booking);
  return p_id;
end;
$$;

create or replace function public.record_team_customer_collection(p_id uuid,p_body jsonb)
returns uuid language sql security definer set search_path='' as $$
  select public.record_team_financial_transaction(p_id,'collection',p_body);
$$;

create or replace function public.reverse_team_financial_transaction(p_kind text,p_id uuid,p_reason text)
returns void language plpgsql security definer set search_path='' as $$
declare
  booking uuid;
  present boolean;
begin
  perform public.require_team_finance_admin();
  perform public.lock_team_cash_posting();
  if p_reason is null or length(btrim(p_reason)) not between 1 and 500 then
    raise exception 'Provide a reversal reason.' using errcode='22023';
  end if;
  if p_kind='collection' then select query_id into booking from public.team_collections where id=p_id;
  elsif p_kind='vendor_payment' then select query_id into booking from public.team_payments where id=p_id;
  elsif p_kind='entry' then select query_id into booking from public.team_financial_entries where id=p_id;
  else raise exception 'Select an existing transaction.' using errcode='22023'; end if;
  present := found;
  if not present or (booking is not null and exists(select 1 from public.team_queries where id=booking and is_test)) then
    raise exception 'Select an existing business transaction.' using errcode='22023';
  end if;
  if exists(select 1 from public.team_finance_reversals where kind=p_kind and transaction_id=p_id and reason=btrim(p_reason)) then
    return;
  end if;
  insert into public.team_finance_reversals(kind,transaction_id,reason,recorded_by)
    values(p_kind,p_id,btrim(p_reason),auth.uid());
  if booking is not null then perform public.assert_team_posted_finance(booking); end if;
end;
$$;

create function public.guard_team_reversed_receipt_issuance()
returns trigger language plpgsql security definer set search_path='' as $$
begin
  perform public.lock_team_cash_posting();
  if old.receipt_snapshot is null and new.receipt_snapshot is not null and exists(
    select 1 from public.team_finance_reversals where kind='collection' and transaction_id=old.id
  ) then
    raise exception 'A reversed collection cannot receive a new receipt.' using errcode='22023';
  end if;
  return new;
end;
$$;
create trigger guard_team_reversed_receipt_issuance
before update of receipt_snapshot on public.team_collections
for each row execute function public.guard_team_reversed_receipt_issuance();
revoke all on function public.guard_team_reversed_receipt_issuance() from public,anon,authenticated,service_role;

create function public.get_team_posted_finance(p_query_id uuid)
returns jsonb language plpgsql stable security definer set search_path='' as $$
begin
  perform public.require_team_finance_admin();
  return public.team_posted_finance_state(p_query_id);
end;
$$;

create or replace function public.get_team_customer_collections(p_query_id uuid)
returns jsonb language plpgsql stable security definer set search_path='' as $$
declare ledger jsonb;
begin
  perform public.require_team_finance_admin();
  ledger := public.team_posted_finance_state(p_query_id);
  return jsonb_build_object(
    'bookings',coalesce((select jsonb_agg(jsonb_build_object('id',q.id,'reference',q.reference,'customer_name',q.customer_name))
      from public.team_queries q where q.id=p_query_id and not q.is_test and q.status in ('Draft','Shared','Confirmed')),'[]'::jsonb),
    'collections',coalesce((select jsonb_agg(c order by c.payment_date,c.id) from public.team_active_posted_collections c
      join public.team_queries q on q.id=c.query_id where q.id=p_query_id and not q.is_test),'[]'::jsonb),
    'ledger',ledger
  );
end;
$$;

-- Keep the invoice register contract while reading completion and payable
-- amounts from the same authoritative balances as Client Accounts.
create or replace function public.team_tax_invoice_account(p_query uuid)
returns table (
  id uuid, reference text, customer_name text, completed boolean, sales_before_tax numeric,
  gst_amount numeric, tcs_amount numeric, vendor_payable numeric, vendor_paid numeric
)
language plpgsql stable security definer set search_path='' as $$
begin
  perform public.require_team_finance_admin();
  return query
    select q.id,q.reference,q.customer_name,
      coalesce(q.status='Confirmed' and (l.ledger->>'customer_payable')::numeric>0 and
        (l.ledger->>'customer_payable')::numeric=(l.ledger->>'collected')::numeric-(l.ledger->>'refunded')::numeric,false),
      (l.ledger->>'sales_before_tax')::numeric,(l.ledger->>'gst_assessed')::numeric,
      (l.ledger->>'tcs_assessed')::numeric,(l.ledger->>'supplier_payable')::numeric,(l.ledger->>'supplier_paid')::numeric
    from public.team_queries q cross join lateral (
      select public.team_posted_finance_state(q.id) ledger
    ) l
    where not q.is_test and (p_query is null or q.id=p_query) and
      (q.status='Confirmed' or exists(select 1 from public.team_client_tax_invoices i where i.query_id=q.id))
    order by q.reference;
end;
$$;

create or replace function public.team_profit_allocations()
returns table(recipient text,percentage int,allocated numeric,used numeric,available numeric)
language sql stable set search_path='' as $$
  select r.recipient,r.pct,null::numeric,
    coalesce((select sum(e.amount) from public.team_active_posted_entries e
      where e.counterparty=r.recipient and e.kind in ('company_expense','profit_distribution')),0),
    null::numeric
  from (values ('Company Corpus',40),('Gideon',20),('Subi',20),('Sree',20)) r(recipient,pct);
$$;

create or replace function public.get_team_finance_workspace()
returns jsonb language plpgsql stable security definer set search_path='' as $$
begin
  perform public.require_team_finance_admin();
  return (
    with relevant as (
      select id,reference,customer_name,status,is_test,owner_id from public.team_queries where not is_test
    ), booking_state as (
      select q.*,b.booking_date,b.booked_by,b.is_personal,b.actual_profit,
        public.team_posted_finance_state(q.id) as ledger
      from relevant q left join public.team_booking_finance b on b.query_id=q.id
      where q.status in ('Confirmed','Cancelled') or
        exists(select 1 from public.team_active_posted_collections c where c.query_id=q.id)
    ), balances as (
      select id as query_id,status,booking_date,
        coalesce(booked_by,owner_id) as booked_by,coalesce(is_personal,false) as is_personal, actual_profit, ledger,
        (ledger->>'sales_before_tax')::numeric as sales_before_tax,
        (ledger->>'customer_payable')::numeric as customer_payable,
        (ledger->>'supplier_payable')::numeric as vendor_payable,
        (ledger->>'supplier_outstanding')::numeric as supplier_outstanding,
        (ledger->>'supplier_unallocated')::numeric as supplier_unallocated,
        (ledger->>'collected')::numeric as received,
        (ledger->>'refunded')::numeric as refunded,
        (ledger->>'supplier_paid')::numeric as paid,
        null::numeric as corpus_allocation, null::numeric as individual_allocation
      from booking_state
    ), bookings as (
      select b.*,customer_payable-received+refunded as customer_balance,
        to_char(booking_date,'YYYY-MM') as booking_month from balances b
    ), performance as (
      select booking_month as month,booked_by,grouping(booked_by)=1 as team,count(*) as bookings,
        null::numeric as actual_profit,
        case when count(*)=count(sales_before_tax) then coalesce(sum(sales_before_tax),0) end as sales,
        null::numeric as margin
      from bookings where status='Confirmed'
      group by grouping sets ((booking_month,booked_by),(booking_month),(booked_by),())
    ), cash_modes as (
      select c.payment_mode,sum(c.amount) as total from public.team_active_posted_collections c
      join relevant q on q.id=c.query_id group by c.payment_mode
    )
    select jsonb_build_object(
      'queries',coalesce((select jsonb_agg(q) from relevant q),'[]'::jsonb),
      'bookings',coalesce((select jsonb_agg(b order by booking_date,query_id) from bookings b),'[]'::jsonb),
      'collections',coalesce((select jsonb_agg(to_jsonb(c)||jsonb_build_object('reversed',r.transaction_id is not null)
        order by c.payment_date,c.id) from public.team_collections c join relevant q on q.id=c.query_id
        left join public.team_finance_reversals r on r.kind='collection' and r.transaction_id=c.id),'[]'::jsonb),
      'payments',coalesce((select jsonb_agg(to_jsonb(p)||jsonb_build_object('reversed',r.transaction_id is not null)
        order by p.payment_date,p.id) from public.team_payments p join relevant q on q.id=p.query_id
        left join public.team_finance_reversals r on r.kind='vendor_payment' and r.transaction_id=p.id),'[]'::jsonb),
      'entries',coalesce((select jsonb_agg(to_jsonb(e)||jsonb_build_object('reversed',r.transaction_id is not null)
        order by e.transaction_date desc,e.id) from public.team_financial_entries e
        left join public.team_finance_reversals r on r.kind='entry' and r.transaction_id=e.id),'[]'::jsonb),
      'events',coalesce((select jsonb_agg(to_jsonb(e)||jsonb_build_object('reversal_reason',r.reason)
        order by e.event_date desc,e.id) from public.team_posted_finance_events e
        left join public.team_posted_finance_reversals r on r.event_id=e.id),'[]'::jsonb),
      'allocations',coalesce((select jsonb_agg(a) from public.team_profit_allocations() a),'[]'::jsonb),
      'performance',coalesce((select jsonb_agg(p) from performance p),'[]'::jsonb),
      'collectionModes',coalesce((select jsonb_object_agg(payment_mode,total) from cash_modes),'{}'::jsonb),
      'summary',(select jsonb_build_object(
        'customerPayable',case when count(*) filter(where status='Confirmed')=count(customer_payable) filter(where status='Confirmed')
          then coalesce(sum(customer_payable) filter(where status='Confirmed'),0) end,
        'vendorPayable',case when count(*) filter(where status='Confirmed')=count(vendor_payable) filter(where status='Confirmed')
          then coalesce(sum(vendor_payable) filter(where status='Confirmed'),0) end,
        'customerOutstanding',case when count(*) filter(where status='Confirmed')=count(customer_balance) filter(where status='Confirmed')
          then coalesce(sum(greatest(customer_balance,0)) filter(where status='Confirmed'),0) end,
        'vendorOutstanding',case when count(*) filter(where status='Confirmed')=count(supplier_outstanding) filter(where status='Confirmed')
          then coalesce(sum(supplier_outstanding) filter(where status='Confirmed'),0) end,
        'received',coalesce(sum(received),0),'paid',coalesce(sum(paid),0)
      ) from bookings)
    )
  );
end;
$$;

revoke all on function public.require_team_finance_admin(),public.lock_team_cash_posting(),
 public.team_cash_reference_used(text),public.team_posted_finance_state(uuid),public.assert_team_posted_finance(uuid),
 public.team_profit_allocations() from public,anon,authenticated,service_role;
revoke all on function public.record_team_posted_finance_event(uuid,uuid,text,jsonb),
 public.reverse_team_posted_finance_event(uuid,text),public.get_team_posted_finance(uuid),
 public.get_team_finance_workspace(),public.record_team_financial_transaction(uuid,text,jsonb),
 public.reverse_team_financial_transaction(text,uuid,text),
 public.get_team_customer_collections(uuid),public.record_team_customer_collection(uuid,jsonb)
 from public,anon,authenticated,service_role;
grant execute on function public.record_team_posted_finance_event(uuid,uuid,text,jsonb),
 public.reverse_team_posted_finance_event(uuid,text),public.get_team_posted_finance(uuid),
 public.get_team_finance_workspace(),public.record_team_financial_transaction(uuid,text,jsonb),
 public.reverse_team_financial_transaction(text,uuid,text),
 public.get_team_customer_collections(uuid),public.record_team_customer_collection(uuid,jsonb) to authenticated;

commit;
