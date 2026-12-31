-- Additive migration. Apply only after verifying a current backup.
begin;
create table public.team_business_bank_opening (
  singleton boolean primary key default true check(singleton),
  opening_date date not null check(opening_date = date '2026-12-14'),
  amount_paise bigint not null check(amount_paise >= 0),
  evidence text not null check(length(trim(evidence)) between 1 and 500),
  confirmed_by uuid not null default auth.uid(), confirmed_at timestamptz not null default now()
);
create table public.team_business_bank_entries (
  id uuid primary key, transaction_date date not null check(transaction_date >= date '2026-12-14'),
  direction text not null check(direction in ('in','out')),
  category text not null check(category in ('Marketing','Customer gifts','Software subscriptions','Accounting and filing fees','Office and business expenses','Bank charges','Other operating expense','Capital introduced','Cash deposited','Bank interest','Other income','Cash withdrawn')),
  description text not null check(length(trim(description)) between 1 and 500),
  amount_paise bigint not null check(amount_paise between 1 and 99999999999999),
  transaction_reference text not null check(length(trim(transaction_reference)) between 1 and 160),
  recorded_by uuid not null default auth.uid(), recorded_at timestamptz not null default now(),
  check((direction='in')=(category in ('Capital introduced','Cash deposited','Bank interest','Other income')))
);
create unique index team_business_bank_ref on public.team_business_bank_entries(lower(trim(transaction_reference)));
create table public.team_business_bank_reviews (
  row_id text primary key, fingerprint text not null, decision text not null check(decision in ('bank','other')),
  evidence text not null check(length(trim(evidence)) between 1 and 500),
  reviewed_by uuid not null default auth.uid(), reviewed_at timestamptz not null default now()
);
create table public.team_business_bank_qr (
  singleton boolean primary key default true check(singleton), png text not null check(length(png) <= 700000 and png ~ '^data:image/png;base64,[A-Za-z0-9+/=]+$'),
  uploaded_by uuid not null default auth.uid(), uploaded_at timestamptz not null default now()
);
create table public.team_business_bank_voids (
  entry_id uuid primary key references public.team_business_bank_entries(id), reason text not null check(length(trim(reason)) between 1 and 500),
  voided_by uuid not null default auth.uid(), voided_at timestamptz not null default now()
);
alter table public.team_business_bank_reviews enable row level security;
alter table public.team_business_bank_qr enable row level security;
alter table public.team_business_bank_voids enable row level security;
revoke all on public.team_business_bank_reviews,public.team_business_bank_qr,public.team_business_bank_voids from public,anon,authenticated;
alter table public.team_business_bank_opening enable row level security;
alter table public.team_business_bank_entries enable row level security;
revoke all on public.team_business_bank_opening,public.team_business_bank_entries from public,anon,authenticated;
-- Only controlled admin RPCs access these tables.
create function public.confirm_team_business_bank_opening(p_date date,p_amount_paise bigint,p_evidence text)
returns void language plpgsql security definer set search_path='' as $$
begin
  perform public.require_team_finance_admin();
  perform public.lock_team_cash_posting();
  if p_date > (now() at time zone 'Asia/Kolkata')::date then raise exception 'Opening date cannot be in the future'; end if;
  insert into public.team_business_bank_opening(opening_date,amount_paise,evidence) values(p_date,p_amount_paise,trim(p_evidence));
end; $$;
create function public.record_team_business_bank_entry(p_id uuid,p_date date,p_direction text,p_category text,p_description text,p_amount_paise bigint,p_reference text)
returns void language plpgsql security definer set search_path='' as $$
declare prior public.team_business_bank_entries; start_on date;
begin
  perform public.require_team_finance_admin();
  perform public.lock_team_cash_posting();
  select * into prior from public.team_business_bank_entries where id=p_id;
  if found then
    if (prior.transaction_date,prior.direction,prior.category,prior.description,prior.amount_paise,prior.transaction_reference) is distinct from (p_date,p_direction,p_category,trim(p_description),p_amount_paise,trim(p_reference)) then raise exception 'Retry details changed'; end if;
    return;
  end if;
  select opening_date into start_on from public.team_business_bank_opening;
  if p_date < coalesce(start_on,date '2026-12-14') or p_date > (now() at time zone 'Asia/Kolkata')::date then raise exception 'Invalid transaction date'; end if;
  if public.team_cash_reference_used(p_reference) then raise exception 'Already recorded in CRM'; end if;
  insert into public.team_business_bank_entries(id,transaction_date,direction,category,description,amount_paise,transaction_reference)
  values(p_id,p_date,p_direction,p_category,trim(p_description),p_amount_paise,trim(p_reference));
end; $$;
create function public.get_team_business_bank_workspace()
returns jsonb language plpgsql stable security definer set search_path='' as $$
declare result jsonb; start_on date;
begin
  perform public.require_team_finance_admin();
  select opening_date into start_on from public.team_business_bank_opening;
  start_on:=coalesce(start_on,date '2026-12-14');
  with bank_rows as (
    select 'collection:'||c.id as id,c.payment_date as day,'in'::text as direction,'Customer collection'::text as category,c.payer_name as description,round(c.amount*100)::bigint as amount_paise,c.transaction_reference as ref,q.reference as booking,
      case when c.received_into in ('MadrasTrails IndusInd Bank','MadrasTrails — IndusInd Bank','MadrasTrails Official Bank Account') and c.payment_mode <> 'Cash' then 'bank' when c.received_into='Cash in Hand' then 'other' else 'review' end as account_status
    from public.team_active_posted_collections c join public.team_queries q on q.id=c.query_id where not q.is_test
    union all
    select 'payment:'||p.id,p.payment_date,'out','Supplier payment',p.vendor_name,round(p.amount*100)::bigint,p.transaction_reference,q.reference,
      case when p.paid_from in ('MadrasTrails IndusInd Bank','MadrasTrails — IndusInd Bank','MadrasTrails Official Bank Account') and p.payment_mode <> 'Cash' then 'bank' when p.paid_from='Cash in Hand' then 'other' else 'review' end
    from public.team_active_posted_payments p join public.team_queries q on q.id=p.query_id where not q.is_test
    union all
    select 'entry:'||e.id,e.transaction_date,'out',case e.kind when 'customer_refund' then 'Customer refund' when 'profit_distribution' then 'Profit withdrawal' else 'Company expense' end,e.counterparty,round(e.amount*100)::bigint,e.transaction_reference,q.reference,
      case when r.body->>'account' in ('MadrasTrails IndusInd Bank','MadrasTrails — IndusInd Bank','MadrasTrails Official Bank Account') and r.body->>'mode' in ('Bank Transfer','UPI','Card') then 'bank' when r.body->>'account'='Cash in Hand' then 'other' when e.kind in ('profit_distribution','company_expense') and exists(select 1 from public.team_distribution_postings d where d.entry_id=e.id) then 'bank' else 'review' end
    from public.team_active_posted_entries e left join public.team_queries q on q.id=e.query_id left join public.team_finance_requests r on r.id=e.id where (q.id is null or not q.is_test) and e.kind in ('customer_refund','company_expense','profit_distribution')
    union all
    select 'event:'||e.id,e.event_date,case when e.kind in ('supplier_refund','itc_recovery','supplier_tcs_recovered') then 'in' else 'out' end,replace(e.kind,'_',' '),e.kind,round(e.amount*100)::bigint,e.detail->>'cash_key',q.reference,'review'
    from public.team_active_posted_finance_events e join public.team_queries q on q.id=e.query_id where not q.is_test and e.kind in ('supplier_refund','gst_remittance','tcs_remittance','itc_recovery','supplier_tcs_recovered','expense_payment')
    union all
    select 'manual:'||m.id,m.transaction_date,m.direction,m.category,m.description,m.amount_paise,m.transaction_reference,null,'bank' from public.team_business_bank_entries m where not exists(select 1 from public.team_business_bank_voids v where v.entry_id=m.id)
  ), scoped as (select *,md5(to_jsonb(bank_rows)::text) as fingerprint from bank_rows where day>=start_on and day<=(now() at time zone 'Asia/Kolkata')::date and account_status<>'other'), classified as (
    select s.*,coalesce(r.decision,s.account_status) as effective_status from scoped s left join public.team_business_bank_reviews r on r.row_id=s.id and r.fingerprint=s.fingerprint
  ), marked as (
    select s.*,case when nullif(trim(ref),'') is not null and count(*) filter(where effective_status<>'other') over(partition by lower(trim(ref)))>1 and effective_status<>'other' then 'duplicate' else effective_status end as status from classified s
  )
  select jsonb_build_object('opening',(select to_jsonb(o) from public.team_business_bank_opening o),'rows',coalesce(jsonb_agg(to_jsonb(marked) order by day,id),'[]'::jsonb),'qr',(select png from public.team_business_bank_qr)) into result from marked;
  return result;
end; $$;
revoke all on function public.confirm_team_business_bank_opening(date,bigint,text),public.record_team_business_bank_entry(uuid,date,text,text,text,bigint,text),public.get_team_business_bank_workspace() from public,anon,authenticated;
grant execute on function public.confirm_team_business_bank_opening(date,bigint,text),public.record_team_business_bank_entry(uuid,date,text,text,text,bigint,text),public.get_team_business_bank_workspace() to authenticated;
create function public.review_team_business_bank_row(p_id text,p_fingerprint text,p_decision text,p_evidence text)
returns void language plpgsql security definer set search_path='' as $$
declare row_value jsonb;
begin
  perform public.require_team_finance_admin();
  perform public.lock_team_cash_posting();
  select value into row_value from jsonb_array_elements(public.get_team_business_bank_workspace()->'rows') where value->>'id'=p_id;
  if row_value is null or row_value->>'fingerprint' is distinct from p_fingerprint or row_value->>'account_status' <> 'review' then raise exception 'Transaction is no longer eligible for review'; end if;
  insert into public.team_business_bank_reviews(row_id,fingerprint,decision,evidence) values(p_id,p_fingerprint,p_decision,trim(p_evidence))
  on conflict(row_id) do update set fingerprint=excluded.fingerprint,decision=excluded.decision,evidence=excluded.evidence,reviewed_by=auth.uid(),reviewed_at=now();
end; $$;
create function public.save_team_business_bank_qr(p_png text)
returns void language plpgsql security definer set search_path='' as $$
begin
  perform public.require_team_finance_admin();
  if p_png is null or length(p_png)>700000 or p_png !~ '^data:image/png;base64,[A-Za-z0-9+/=]+$' or substring(decode(split_part(p_png,',',2),'base64') from 1 for 8)<>decode('89504e470d0a1a0a','hex') then raise exception 'Upload a valid PNG image'; end if;
  insert into public.team_business_bank_qr(png) values(p_png) on conflict(singleton) do update set png=excluded.png,uploaded_by=auth.uid(),uploaded_at=now();
end; $$;
create function public.void_team_business_bank_entry(p_id uuid,p_reason text)
returns void language plpgsql security definer set search_path='' as $$
begin
  perform public.require_team_finance_admin();
  perform public.lock_team_cash_posting();
  insert into public.team_business_bank_voids(entry_id,reason) values(p_id,trim(p_reason));
end; $$;
revoke all on function public.review_team_business_bank_row(text,text,text,text),public.save_team_business_bank_qr(text),public.void_team_business_bank_entry(uuid,text) from public,anon,authenticated;
grant execute on function public.review_team_business_bank_row(text,text,text,text),public.save_team_business_bank_qr(text),public.void_team_business_bank_entry(uuid,text) to authenticated;
commit;
