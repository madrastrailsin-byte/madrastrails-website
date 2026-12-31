-- Review artifact only. Requires the Phase 2 ledger and Phase 3 MFA helpers.
-- All amounts are rupees. Posted state and payout splits come from existing ledger functions.
create function mt_security.staff_identity() returns text
language plpgsql stable security definer set search_path='' as $$
declare staff text;
begin
 perform mt_security.require_session(false);
 select m.username into staff from public.team_members m
 where m.user_id=auth.uid() and m.role='staff' and m.username in ('sree','subi');
 if staff is null then raise exception 'Staff access required' using errcode='42501'; end if;
 return staff;
end $$;
revoke all on function mt_security.staff_identity() from public,anon,authenticated,service_role;

create function public.staff_dashboard() returns jsonb
language plpgsql stable security definer set search_path='' as $$
declare staff text:=mt_security.staff_identity(); recipient_name text:=initcap(staff);
begin
 return (
 with books as materialized (
   select q.id,q.owner_id,coalesce(b.booked_by,q.owner_id) booked_by,q.status,
     public.team_posted_finance_state(q.id) ledger
   from public.team_queries q left join public.team_booking_finance b on b.query_id=q.id
   where not q.is_test and not coalesce(b.is_personal,false)
     and (q.status='Confirmed' or q.owner_id=auth.uid() and exists(
       select from public.team_active_posted_collections c where c.query_id=q.id))
 ), closed as materialized (
   select id,booked_by,(ledger->>'sales_before_tax')::numeric sales,
     public.team_booking_release_state(id,ledger) rel from books where status='Confirmed'
 ), scores as (
   select m.username,count(c.id) bookings,
    case when count(c.id)=count(c.sales) then coalesce(sum(c.sales),0) end sales
   from public.team_members m left join closed c on c.booked_by=m.user_id
   where m.username in ('sree','subi','admin') group by m.username
 ), own as (
   select (ledger->>'customer_payable')::numeric payable,
     (ledger->>'collected')::numeric-(ledger->>'refunded')::numeric net,
     (ledger->>'supplier_payable')::numeric due,
     (ledger->>'supplier_paid')::numeric paid,
     (ledger->>'supplier_outstanding')::numeric outstanding,
     (ledger->>'supplier_unallocated')::numeric unallocated
   from books where owner_id=auth.uid() and status='Confirmed'
 ), slices as (
   select c.id,(p->>'allocated')::numeric allocated,(p->>'available')::numeric available
   from closed c left join lateral jsonb_array_elements(c.rel->'payouts') p
     on p->>'recipient'=recipient_name
   where c.rel->>'approval_status'='approved'
 )
 select jsonb_build_object(
 'business',(select jsonb_build_object('closed',count(*),
    'sales',case when count(*)=count(sales) then coalesce(sum(sales),0) end,
    'verified',case when count(*)=count(rel->>'actual_distributable') filter(where rel->>'approval_status'='approved')
      then coalesce(sum((rel->>'actual_distributable')::numeric),0) end,
    'estimated',case when count(*)=count(rel->>'projected_profit') then coalesce(sum((rel->>'projected_profit')::numeric),0) end) from closed),
 'scores',(select jsonb_object_agg(username,jsonb_build_object('closed',bookings,'sales',sales)) from scores),
 'own',(select jsonb_build_object(
    'payable',case when count(*)=count(payable) then coalesce(sum(payable),0) end,
    'net',case when count(*)=count(net) then coalesce(sum(net),0) end,
    'balance',case when count(*)=count(payable-net) then coalesce(sum(payable-net),0) end,
    'due',case when count(*)=count(due) then coalesce(sum(due),0) end,
    'paid',case when count(*)=count(paid) then coalesce(sum(paid),0) end,
    'outstanding',case when count(*)=count(outstanding) and count(*)=count(unallocated) and
      not coalesce(bool_or(unallocated>0 and outstanding>0),false) then coalesce(sum(outstanding),0) end)
    from own),
 'modes',(select jsonb_build_object('cash',coalesce(sum(c.amount) filter(where c.payment_mode='Cash'),0),
   'upi',coalesce(sum(c.amount) filter(where c.payment_mode='UPI'),0),
   'bank',coalesce(sum(c.amount) filter(where c.payment_mode='Bank Transfer'),0),
   'card',coalesce(sum(c.amount) filter(where c.payment_mode='Card'),0))
   from public.team_active_posted_collections c join books b on b.id=c.query_id where b.owner_id=auth.uid()),
 'profit',(select jsonb_build_object(
   'allocated',case when (count(*)>0 or not exists(select from closed)) and count(*)=count(allocated) then coalesce(sum(allocated),0) end,
   'available',case when (count(*)>0 or not exists(select from closed)) and count(*)=count(available) then coalesce(sum(available),0) end,
   'distributed',(select coalesce(sum(e.amount),0) from public.team_active_posted_entries e
     join public.team_distribution_postings d on d.entry_id=e.id
     where d.source='approved_profit' and e.kind='profit_distribution' and e.counterparty=recipient_name)) from slices))
 );
end $$;

create function public.staff_register(p_section text,p_page integer default 1) returns jsonb
language plpgsql stable security definer set search_path='' as $$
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
   select q.id,q.reference,q.customer_name,q.booking_date as record_date,null::timestamptz posted,null::numeric amount,null::text mode
   from owned q where p_section='Client Accounts'
   union all select c.id,q.reference,q.customer_name,c.payment_date,c.created_at,c.amount,c.payment_mode
   from owned q join public.team_active_posted_collections c on c.query_id=q.id where p_section='Collections'
   union all select p.id,q.reference,q.customer_name,p.payment_date,p.created_at,p.amount,p.payment_mode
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
   else jsonb_build_object('amount',amount,'mode',mode) end
   order by record_date desc nulls last,posted desc nulls last,id desc),'[]'::jsonb)) from details
 );
end $$;

create function public.staff_bank_card() returns jsonb
language plpgsql stable security definer set search_path='' as $$
begin
 perform mt_security.staff_identity();
 return jsonb_build_object('qr',(select png from public.team_business_bank_qr));
end $$;
revoke all on function public.staff_dashboard(),public.staff_register(text,integer),public.staff_bank_card() from public,anon,service_role;
grant execute on function public.staff_dashboard(),public.staff_register(text,integer),public.staff_bank_card() to authenticated;
