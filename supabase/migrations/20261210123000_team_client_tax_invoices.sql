begin;

create table public.team_client_tax_invoices (
  id uuid primary key default gen_random_uuid(),
  query_id uuid not null references public.team_queries(id) on delete restrict,
  kind text not null check (kind in ('customer', 'supplier')),
  invoice_number text not null,
  invoice_date date not null,
  supplier_name text not null,
  object_path text unique,
  snapshot jsonb,
  created_by uuid not null default auth.uid(),
  created_at timestamptz not null default now(),
  check ((kind = 'supplier' and object_path is not null and snapshot is null) or
         (kind = 'customer' and object_path is null and snapshot is not null))
);
create unique index team_one_customer_tax_invoice on public.team_client_tax_invoices (query_id) where kind = 'customer';
create unique index team_supplier_tax_invoice_identity on public.team_client_tax_invoices
  (query_id, lower(btrim(supplier_name)), lower(btrim(invoice_number)), invoice_date) where kind = 'supplier';
create table public.team_tax_invoice_counters (
  fiscal_year integer primary key,
  last_number integer not null
);
alter table public.team_client_tax_invoices enable row level security;
alter table public.team_tax_invoice_counters enable row level security;
revoke all on public.team_client_tax_invoices, public.team_tax_invoice_counters from public, anon, authenticated;
grant select on public.team_client_tax_invoices to authenticated;
create policy "Finance admin reads tax invoices" on public.team_client_tax_invoices for select to authenticated
  using (public.is_team_admin() is true);

-- Return existing posted cash. Use the append-only reversal/refund ledgers when installed.
create function public.team_tax_invoice_account(p_query uuid)
returns table (
  id uuid, reference text, customer_name text, completed boolean, sales_before_tax numeric,
  gst_amount numeric, tcs_amount numeric, vendor_payable numeric, vendor_paid numeric
)
language plpgsql stable security definer set search_path = '' as $$
declare
  corrections_available boolean := to_regclass('public.team_finance_reversals') is not null
    and to_regclass('public.team_financial_entries') is not null;
  statement text;
begin
  if public.is_team_admin() is distinct from true then
    raise exception 'Finance administrator required' using errcode = '42501';
  end if;
  statement := 'select q.id,q.reference,q.customer_name,
    coalesce(q.status = ''Confirmed'' and b.customer_payable > 0 and b.customer_payable = c.total' ||
    case when corrections_available then ' - f.total' else '' end ||
    ',false),b.sales_before_tax,b.gst_amount,b.tcs_amount,b.vendor_payable,p.total
    from public.team_queries q left join public.team_booking_finance b on b.query_id=q.id
    cross join lateral (select coalesce(sum(c.amount),0) as total from public.team_collections c where c.query_id=q.id' ||
    case when corrections_available then ' and not exists (select 1 from public.team_finance_reversals r
      where r.kind=''collection'' and r.transaction_id=c.id)' else '' end ||
    ') c cross join lateral (select coalesce(sum(p.amount),0) as total from public.team_payments p where p.query_id=q.id' ||
    case when corrections_available then ' and not exists (select 1 from public.team_finance_reversals r
      where r.kind=''vendor_payment'' and r.transaction_id=p.id)' else '' end || ') p' ||
    case when corrections_available then ' cross join lateral (select coalesce(sum(e.amount),0) as total from public.team_financial_entries e
      where e.query_id=q.id and e.kind=''customer_refund'' and not exists
        (select 1 from public.team_finance_reversals r where r.kind=''entry'' and r.transaction_id=e.id)) f' else '' end ||
    ' where not q.is_test and ($1 is null or q.id=$1) and (q.status=''Confirmed'' or exists
        (select 1 from public.team_client_tax_invoices i where i.query_id=q.id)) order by q.reference';
  return query execute statement using p_query;
end;
$$;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('team-supplier-tax-invoices', 'team-supplier-tax-invoices', false, 10485760, array['application/pdf']);
create policy "Finance admin uploads supplier invoice PDFs" on storage.objects for insert to authenticated
  with check (bucket_id='team-supplier-tax-invoices' and public.is_team_admin() is true
    and name ~ '^[0-9a-f-]{36}/[0-9a-f-]{36}\.pdf$');
create policy "Finance admin reads registered supplier invoice PDFs" on storage.objects for select to authenticated
  using (bucket_id='team-supplier-tax-invoices' and public.is_team_admin() is true and exists
    (select 1 from public.team_client_tax_invoices i where i.object_path=objects.name));

create function public.save_team_supplier_tax_invoice(
  p_query uuid, p_number text, p_date date, p_supplier text, p_path text
)
returns uuid language plpgsql security definer set search_path = '' as $$
declare invoice_id uuid;
begin
  if public.is_team_admin() is distinct from true then
    raise exception 'Finance administrator required' using errcode = '42501';
  end if;
  if nullif(btrim(p_number),'') is null or length(p_number)>100 or p_date is null or
     nullif(btrim(p_supplier),'') is null or length(p_supplier)>200 or p_path is null or
     p_path !~ ('^'||p_query::text||'/[0-9a-f-]{36}\.pdf$') or
     not exists (select 1 from public.team_tax_invoice_account(p_query) where completed) or
     not exists (select 1 from storage.objects where bucket_id='team-supplier-tax-invoices' and name=p_path)
  then raise exception 'A completed account and uploaded invoice PDF are required' using errcode='22023'; end if;
  insert into public.team_client_tax_invoices(query_id,kind,invoice_number,invoice_date,supplier_name,object_path)
    values (p_query,'supplier',btrim(p_number),p_date,btrim(p_supplier),p_path) returning id into invoice_id;
  return invoice_id;
end;
$$;

create function public.generate_team_customer_tax_invoice(p_query uuid, p_invoice jsonb)
returns uuid language plpgsql security definer set search_path = '' as $$
declare
  account record;
  invoice_id uuid;
  item jsonb;
  required_field text;
  base_total numeric := 0;
  gst_total numeric := 0;
  tax_total numeric;
  rate numeric;
  cgst numeric;
  sgst numeric;
  igst numeric;
  base numeric;
  issued_date date := (now() at time zone 'Asia/Kolkata')::date;
  fy integer;
  serial integer;
  issuer text := btrim(p_invoice->>'issuer');
begin
  if public.is_team_admin() is distinct from true then
    raise exception 'Finance administrator required' using errcode='42501';
  end if;
  perform 1 from public.team_queries where id=p_query for update;
  select id into invoice_id from public.team_client_tax_invoices where query_id=p_query and kind='customer';
  if found then return invoice_id; end if;
  select * into account from public.team_tax_invoice_account(p_query);
  if not found or not account.completed or account.sales_before_tax is null or account.gst_amount is null or
     account.tcs_amount is null or (p_invoice->'caConfirmed') is distinct from 'true'::jsonb or
     jsonb_typeof(p_invoice->'lines') is distinct from 'array'
  then raise exception 'Completed account, verified tax details and invoice lines are required' using errcode='22023'; end if;
  if jsonb_array_length(p_invoice->'lines') not between 1 and 50 or
     coalesce(p_invoice->>'gstin','') !~ '^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][A-Z0-9]Z[A-Z0-9]$' or
     (nullif(btrim(p_invoice->>'recipientGstin'),'') is not null and
       p_invoice->>'recipientGstin' !~ '^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][A-Z0-9]Z[A-Z0-9]$') or
     (p_invoice->>'reverseCharge') is null or p_invoice->>'reverseCharge' not in ('Yes','No') or
     pg_column_size(p_invoice) > 48000
  then raise exception 'Check tax invoice fields' using errcode='22023'; end if;
  foreach required_field in array array['issuer','issuerAddress','recipientAddress','placeOfSupply','caReference','authorizedBy'] loop
    if nullif(btrim(p_invoice->>required_field),'') is null then
      raise exception 'Complete all invoice particulars' using errcode='22023';
    end if;
  end loop;
  for item in select value from jsonb_array_elements(p_invoice->'lines') loop
    if nullif(btrim(item->>'description'),'') is null or coalesce(item->>'sac','') !~ '^[0-9]{4,8}$' or
       coalesce(item->>'taxable','') !~ '^[0-9]{1,12}(\.[0-9]{1,2})?$' or
       coalesce(item->>'rate','') !~ '^[0-9]{1,3}(\.[0-9]{1,4})?$' or
       coalesce(item->>'cgst','') !~ '^[0-9]{1,12}(\.[0-9]{1,2})?$' or
       coalesce(item->>'sgst','') !~ '^[0-9]{1,12}(\.[0-9]{1,2})?$' or
       coalesce(item->>'igst','') !~ '^[0-9]{1,12}(\.[0-9]{1,2})?$'
    then raise exception 'Check service description, SAC and amounts' using errcode='22023'; end if;
    base := (item->>'taxable')::numeric;
    rate := (item->>'rate')::numeric;
    cgst := (item->>'cgst')::numeric;
    sgst := (item->>'sgst')::numeric;
    igst := (item->>'igst')::numeric;
    tax_total := cgst+sgst+igst;
    if rate>100 or (igst>0 and (cgst>0 or sgst>0)) or abs(cgst-sgst)>0.01 or
       abs(tax_total - round(base*rate/100,2))>0.01
    then raise exception 'GST components do not match the assessed rate' using errcode='22023'; end if;
    base_total := base_total + base;
    gst_total := gst_total + tax_total;
  end loop;
  if base_total<>account.sales_before_tax or gst_total<>account.gst_amount or gst_total<=0 then
    raise exception 'Invoice totals must match the recorded taxable sale and GST' using errcode='22023';
  end if;
  fy := extract(year from issued_date)::integer - case when extract(month from issued_date)<4 then 1 else 0 end;
  insert into public.team_tax_invoice_counters(fiscal_year,last_number) values(fy,1)
    on conflict(fiscal_year) do update set last_number=team_tax_invoice_counters.last_number+1
    returning last_number into serial;
  if serial > 999999 then raise exception 'Tax invoice series exhausted'; end if;
  insert into public.team_client_tax_invoices(query_id,kind,invoice_number,invoice_date,supplier_name,snapshot)
    values (p_query,'customer','MT/'||fy||'/'||lpad(serial::text,6,'0'),issued_date,issuer,
      p_invoice || jsonb_build_object('customer',account.customer_name,'bookingReference',account.reference,
        'taxableTotal',base_total,'gstTotal',gst_total,'tcs',account.tcs_amount))
    returning id into invoice_id;
  return invoice_id;
end;
$$;

revoke all on function public.team_tax_invoice_account(uuid),
 public.save_team_supplier_tax_invoice(uuid,text,date,text,text),
 public.generate_team_customer_tax_invoice(uuid,jsonb) from public, anon, authenticated;
grant execute on function public.team_tax_invoice_account(uuid),
 public.save_team_supplier_tax_invoice(uuid,text,date,text,text),
 public.generate_team_customer_tax_invoice(uuid,jsonb) to authenticated;

commit;
