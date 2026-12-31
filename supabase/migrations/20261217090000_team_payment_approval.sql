-- Incremental migration against the deployed supplier + payer attribution schema.
-- No historical rows are rewritten. Retain the collection trigger on team_collections.
begin;
set local lock_timeout = '5s';
create or replace trigger check_payment_party before insert on public.team_payment_requests
for each row when (new.transaction_kind = 'collection')
execute function mt_security.collection_party();

-- Match the supplier RPC's reference lock. Keep exact retries idempotent.
CREATE OR REPLACE FUNCTION mt_security.submit_team_payment_request(p_id uuid, p_body jsonb)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare q uuid; normalized jsonb; paid date; gst numeric; tcs numeric;
begin
 if public.is_team_admin() or not public.phase2_owner(auth.uid()) then raise exception 'Staff required' using errcode='42501'; end if;
 if p_id is null or jsonb_typeof(p_body) is distinct from 'object' or octet_length(p_body::text)>6000 then
   raise exception 'Invalid request' using errcode='22023'; end if;
 if exists(select from jsonb_each(p_body) e where jsonb_typeof(e.value)<>'string' or e.key not in
 ('query_id','date','amount','party','payer_type','account','reference','mode','purpose','gst','tcs','invoice'))
 or coalesce(p_body->>'amount','') !~ '^[0-9]{1,12}([.][0-9]{1,2})?$'
 or coalesce(p_body->>'date','') !~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$'
 or coalesce(p_body->>'mode','') not in ('Bank Transfer','UPI','Card','Cash')
 or length(trim(coalesce(p_body->>'party',''))) not between 1 and 200
 or length(trim(coalesce(p_body->>'account',''))) not between 1 and 200
 or length(trim(coalesce(p_body->>'reference',''))) not between 1 and 160
 or length(coalesce(p_body->>'purpose',''))>500
 or exists(select from jsonb_each_text(p_body) e where e.key in ('gst','tcs') and e.value<>'' and e.value !~ '^[0-9]{1,12}([.][0-9]{1,2})?$')
 then raise exception 'Invalid details' using errcode='22023'; end if;
 q:=(p_body->>'query_id')::uuid;
 paid:=(p_body->>'date')::date;
 gst:=coalesce(nullif(p_body->>'gst','')::numeric,0);
 tcs:=coalesce(nullif(p_body->>'tcs','')::numeric,0);
 if paid>(now() at time zone 'Asia/Kolkata')::date or (p_body->>'amount')::numeric<=0
 or gst+tcs>(p_body->>'amount')::numeric then raise exception 'Invalid amount or date' using errcode='22023'; end if;
 perform 1 from public.team_queries where id=q and owner_id=auth.uid() and not is_test
 and status in ('Draft','Shared','Confirmed') and (tcs=0 or trip_type='international') for share;
 if not found then raise exception 'Access denied' using errcode='42501'; end if;
 normalized:=(p_body-'invoice')||jsonb_build_object('query_id',q,'reference',trim(p_body->>'reference'));
 perform pg_advisory_xact_lock(hashtextextended(lower(normalized->>'reference'),0));
 if exists(select from public.team_payment_requests where id=p_id and requester=auth.uid()
   and body=normalized and transaction_kind='collection') then return p_id; end if;
 -- A new reference cannot identify a historical receipt that never had one.
 if exists(select from public.team_active_posted_collections c
   where c.query_id=q and c.payment_date=paid and c.amount=(p_body->>'amount')::numeric
     and nullif(trim(c.transaction_reference),'') is null)
 then raise exception 'Unreferenced collection match' using errcode='23505'; end if;
 if public.team_cash_reference_used(normalized->>'reference') or exists(
   select from public.team_payment_requests where status='pending'
    and lower(trim(body->>'reference'))=lower(normalized->>'reference'))
 then raise exception 'Transaction already recorded or awaiting approval' using errcode='23505'; end if;
 insert into public.team_payment_requests(id,query_id,requester,body) values(p_id,q,auth.uid(),normalized)
 on conflict(id) do nothing;
 if not exists(select from public.team_payment_requests where id=p_id and requester=auth.uid() and body=normalized and transaction_kind='collection')
 then raise exception 'Different request details' using errcode='23505'; end if;
 return p_id;
end $function$;

-- Issue the immutable receipt inside the existing approval transaction.
CREATE OR REPLACE FUNCTION mt_security.decide_team_payment(p_id uuid, p_approve boolean)
 RETURNS text
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare r public.team_payment_requests; decision text:=case when p_approve then 'approved' else 'rejected' end;
begin
 perform public.require_team_finance_admin();
 select * into r from public.team_payment_requests where id=p_id for update;
 if not found or p_approve is null then raise exception 'Invalid request' using errcode='22023'; end if;
 if r.status=decision then return decision; end if;
 if r.status<>'pending' then raise exception 'Already reviewed' using errcode='22023'; end if;
 if p_approve then
   perform public.lock_team_cash_posting();
   perform 1 from public.team_queries where id=r.query_id and owner_id=r.requester and not is_test
    and status in ('Draft','Shared','Confirmed') for share;
   if not found then raise exception 'Ownership or booking changed' using errcode='42501'; end if;
   perform public.record_team_financial_transaction(p_id,r.transaction_kind,r.body);
 end if;
 update public.team_payment_requests set status=decision,decided_by=auth.uid(),decided_at=clock_timestamp() where id=p_id;
 if p_approve and r.transaction_kind='collection' then
   perform public.issue_team_receipt(p_id);
 end if;
 return decision;
end $function$;
commit;
