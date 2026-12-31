begin;

CREATE OR REPLACE FUNCTION public.mt_recipient_write(p_actor uuid, p_session uuid, p_query uuid, p_data jsonb, p_version uuid, p_verify boolean, p_supply text)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare b public.team_customer_billing_details; v uuid:=gen_random_uuid(); saved uuid;
begin
 perform mt_security.customer_scope(p_actor,p_session,p_query,false);
 if p_verify is true then
   perform mt_security.customer_scope(p_actor,p_session,p_query,true);
 end if;
 if p_verify is null or (p_verify and (mt_security.live(p_actor,p_session,false) is not true
   or coalesce(p_supply,'') !~ '^[a-f0-9]{64}$')) or
   not exists(select from public.team_queries where id=p_query and not is_test)
 then raise exception 'Administrator review required' using errcode='42501'; end if;
 select * into b from jsonb_populate_record(null::public.team_customer_billing_details,p_data);
 if b.recipient_profile is null or b.address_line_1 is null or b.city is null or b.state is null
  or b.postal_code is null or b.country is null then raise exception 'Incomplete profile'; end if;
 if p_version is not null and not exists(select from public.team_customer_billing_details
    where query_id=p_query and recipient_version=p_version for update)
 then raise exception 'Reload billing details' using errcode='40001'; end if;
 insert into public.team_customer_billing_details as current_bill
  (query_id,billing_address,address_line_1,address_line_2,city,state,postal_code,country,gstin,
   place_of_supply,recipient_profile,recipient_version,reviewed_by,reviewed_at,supply_digest,updated_at)
 values(p_query,b.billing_address,b.address_line_1,b.address_line_2,b.city,b.state,b.postal_code,b.country,
   b.gstin,b.place_of_supply,b.recipient_profile,v,case when p_verify then p_actor end,
   case when p_verify then clock_timestamp() end,decode(p_supply,'hex'),clock_timestamp())
 on conflict(query_id) do update set
  billing_address=excluded.billing_address,address_line_1=excluded.address_line_1,address_line_2=excluded.address_line_2,
  city=excluded.city,state=excluded.state,postal_code=excluded.postal_code,country=excluded.country,
  gstin=excluded.gstin,place_of_supply=excluded.place_of_supply,recipient_profile=excluded.recipient_profile,
  recipient_version=excluded.recipient_version,reviewed_by=excluded.reviewed_by,reviewed_at=excluded.reviewed_at,
  supply_digest=excluded.supply_digest,updated_at=excluded.updated_at
 where current_bill.recipient_version is not distinct from p_version returning recipient_version into saved;
 if saved is null then raise exception 'Reload billing details' using errcode='40001'; end if;
 perform mt_security.privacy_event(p_actor,p_query,v,'billing.write');
 return saved;
end $function$;

CREATE OR REPLACE FUNCTION mt_security.identity_scope(a uuid, s uuid, q uuid, fresh boolean, admin_only boolean)
 RETURNS text
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
DECLARE r text;
BEGIN
 r:=mt_security.customer_scope(a,s,q,admin_only);
 IF fresh AND NOT mt_security.live(a,s,false) THEN RAISE EXCEPTION 'Active session required' USING ERRCODE='42501'; END IF;
 IF NOT EXISTS(SELECT FROM public.team_queries WHERE id=q AND NOT is_test) THEN RAISE EXCEPTION 'Access denied' USING ERRCODE='42501'; END IF;
 RETURN r;
END $function$;


-- Check request and direct posting paths without touching historical rows.
create function mt_security.payment_purpose_guard() returns trigger
language plpgsql set search_path='' as $$
declare purpose text := new.body->>'purpose';
begin
 if jsonb_typeof(new.body->'purpose') is distinct from 'string' or length(purpose)>500 or
    (purpose not in ('Booking Advance','Partial Payment','Final Settlement',
      'Flight Tickets','Seat Selection','Visa','Travel Insurance')
     and not (left(purpose,7)='Other: ' and substring(purpose from 8) ~ '[^[:space:]]'))
 then raise exception 'Select a payment purpose and describe Other' using errcode='22023'; end if;
 return new;
end $$;
revoke all on function mt_security.payment_purpose_guard() from public, anon, authenticated, service_role;
create trigger payment_request_purpose before insert on public.team_payment_requests
 for each row when (new.transaction_kind in ('collection','vendor_payment'))
 execute function mt_security.payment_purpose_guard();
create trigger payment_post_purpose before insert on public.team_finance_requests
 for each row when (new.kind in ('collection','vendor_payment'))
 execute function mt_security.payment_purpose_guard();

-- Append a receipt-only amendment. No ledger, request or issued snapshot update.
create table mt_security.receipt_corrections (
 collection_id uuid primary key references public.team_collections(id) on delete restrict,
 receipt_number text not null unique, original_sha256 text not null,
 previous_purpose text, corrected_purpose text not null, reason text not null,
 recorded_at timestamptz not null default clock_timestamp(),
 recorded_by text not null default session_user, migration text not null
);
alter table mt_security.receipt_corrections enable row level security;
revoke all on mt_security.receipt_corrections from public,anon,authenticated,service_role;
create trigger receipt_correction_immutable before update or delete or truncate
 on mt_security.receipt_corrections for each statement execute function public.phase2_immutable();

do $$
declare target public.team_collections; digest text;
begin
 select * into target from public.team_collections where receipt_number='MT-RCPT-000017' for update;
 if not found then return; end if;
 digest:=encode(sha256(convert_to(target.receipt_snapshot::text,'UTF8')),'hex');
 if digest is distinct from 'fcda05637aca423363103e2ea5be5a90f7c510d30b05f3c28c587fc2013860c0'
   or target.amount is distinct from 150000 or target.purpose is not null
   or not exists(select from public.team_active_posted_collections where id=target.id)
 then raise exception 'Receipt 000017 differs from the reconciled snapshot. Stop and review.'; end if;
 insert into mt_security.receipt_corrections
  (collection_id,receipt_number,original_sha256,previous_purpose,corrected_purpose,reason,migration)
 values(target.id,target.receipt_number,digest,target.receipt_snapshot->>'purpose','Booking Advance',
 'Owner requested completion of missing payment purpose. Original financial posting retained.',
 '20261217140000');
end $$;

-- Apply corrections only on read. The immutable snapshot is never overwritten.
create function mt_security.receipt_display(cid uuid, original jsonb) returns jsonb
language sql stable security definer set search_path='' as $$
 select coalesce((select original || jsonb_build_object('purpose',r.corrected_purpose,'revision',1)
   from mt_security.receipt_corrections r where r.collection_id=cid
    and r.original_sha256=encode(sha256(convert_to(original::text,'UTF8')),'hex')),original)
$$;
revoke all on function mt_security.receipt_display(uuid,jsonb) from public,anon,authenticated,service_role;
CREATE OR REPLACE FUNCTION public.read_approved_receipt(collection_id uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
begin
 perform mt_security.require_session(false);
 return (select mt_security.receipt_display(c.id,c.receipt_snapshot) from public.team_collections c
 where c.id=collection_id and mt_security.approved_staff_payment(c.id));
end $function$;

CREATE OR REPLACE FUNCTION mt_security.issue_team_receipt(collection_id uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
DECLARE
  c public.team_collections%ROWTYPE;
  q public.team_queries%ROWTYPE;
  receipt_data jsonb;
  seq_number text;
BEGIN
  IF public.is_team_admin() IS DISTINCT FROM true THEN
    PERFORM mt_security.require_approved_staff_payment(collection_id);
  END IF;

  SELECT col.* INTO c
  FROM public.team_collections col
  JOIN public.team_queries qry ON qry.id = col.query_id
  WHERE col.id = collection_id
    AND NOT qry.is_test
  FOR UPDATE OF col;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Collection not found';
  END IF;

  IF c.receipt_snapshot IS NOT NULL THEN
    RETURN mt_security.receipt_display(c.id,c.receipt_snapshot);
  END IF;

  SELECT * INTO q
  FROM public.team_queries
  WHERE id = c.query_id;

  IF c.receipt_number IS NULL THEN
    seq_number := nextval(
      'public.team_receipt_number_seq'::regclass
    )::text;

    c.receipt_number := 'MT-RCPT-' ||
      lpad(seq_number, greatest(6, length(seq_number)), '0');
  END IF;

  c.receipt_issued_at := coalesce(c.receipt_issued_at, now());

  receipt_data := jsonb_build_object(
    'receipt_number', c.receipt_number,
    'issued_at', c.receipt_issued_at,
    'booking_reference', q.reference,
    'customer_name', q.customer_name,
    'destination', q.destination,
    'payer_name', c.payer_name,
    'payment_date', c.payment_date,
    'amount', c.amount,
    'payment_mode', c.payment_mode,
    'received_into', c.received_into,
    'transaction_reference', c.transaction_reference,
    'purpose', c.purpose
  );

  UPDATE public.team_collections
  SET receipt_number = c.receipt_number,
      receipt_issued_at = c.receipt_issued_at,
      receipt_snapshot = receipt_data
  WHERE id = collection_id;

  RETURN receipt_data;
END;
$function$;


-- Resolve the booking from the authorized receipt, never a browser-supplied booking.
create function public.team_receipt_view(collection_id uuid) returns jsonb
language plpgsql security definer set search_path='' as $$
declare receipt jsonb; booking uuid;
begin
 perform mt_security.require_session(false);
 if public.is_team_admin() then
   receipt:=public.issue_team_receipt(collection_id);
 else
   receipt:=public.read_approved_receipt(collection_id);
 end if;
 if receipt->>'receipt_number' is null then raise exception 'Receipt unavailable' using errcode='42501'; end if;
 select query_id into strict booking from public.team_collections where id=collection_id;
 return jsonb_build_object('receipt',receipt,'booking',booking);
end $$;
revoke all on function public.team_receipt_view(uuid) from public,anon,service_role;
grant execute on function public.team_receipt_view(uuid) to authenticated;
CREATE OR REPLACE FUNCTION public.staff_register(p_section text, p_page integer DEFAULT 1)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
begin
 perform mt_security.staff_identity();
 if p_section is null or p_section not in ('Client Accounts','Collections','Payments') or p_page is null or p_page<1
 then raise exception 'Invalid register' using errcode='22023'; end if;
 return (
 with owned as materialized (
   select q.id,q.reference,q.customer_name,b.booking_date from public.team_queries q
   left join public.team_booking_finance b on b.query_id=q.id
   where q.owner_id=auth.uid() and not q.is_test and not coalesce(b.is_personal,false)
    and (p_section<>'Client Accounts' or q.status='Confirmed')
 ), records as (
   select q.id,q.reference,q.customer_name,q.booking_date as record_date,null::timestamptz posted,null::numeric amount,null::text mode,null::text purpose
   from owned q where p_section='Client Accounts'
   union all select c.id,q.reference,q.customer_name,c.payment_date,c.created_at,c.amount,c.payment_mode,c.purpose
   from owned q join public.team_active_posted_collections c on c.query_id=q.id where p_section='Collections'
   union all select p.id,q.reference,q.customer_name,p.payment_date,p.created_at,p.amount,p.payment_mode,p.purpose
   from owned q join public.team_active_posted_payments p on p.query_id=q.id where p_section='Payments'
 ), page as materialized (
   select * from records order by record_date desc nulls last,posted desc nulls last,id desc limit 12 offset (p_page::bigint-1)*12
 ), details as materialized (
   select page.*,case when p_section='Client Accounts' then public.team_posted_finance_state(id) end ledger from page
 )
 select jsonb_build_object('total',(select count(*) from records),'rows',coalesce(jsonb_agg(
   jsonb_build_object('reference',reference,'customer',customer_name,'date',record_date) ||
   case when p_section='Client Accounts' then jsonb_build_object('payable',ledger->'customer_payable',
    'net',(ledger->>'collected')::numeric-(ledger->>'refunded')::numeric,
    'balance',(ledger->>'customer_payable')::numeric-(ledger->>'collected')::numeric+(ledger->>'refunded')::numeric)
   when p_section='Collections' and mt_security.approved_staff_payment(details.id) then
    jsonb_build_object('amount',amount,'mode',mode,'purpose',purpose,'receiptId',details.id,'issued',
      exists(select from public.team_collections c where c.id=details.id and c.receipt_snapshot is not null))
   else jsonb_build_object('amount',amount,'mode',mode,'purpose',purpose) end
   order by record_date desc nulls last,posted desc nulls last,id desc),'[]'::jsonb)) from details
 );
end $function$;

commit;
