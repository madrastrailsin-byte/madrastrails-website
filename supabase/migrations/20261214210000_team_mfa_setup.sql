-- Phase 3. Apply once after 20261214201900. Reads Supabase Auth state, never changes auth tables.
begin;
set local lock_timeout='5s';
set local search_path=pg_catalog,public;
create schema mt_security;
revoke all on schema mt_security from public,anon,authenticated,service_role;
create table mt_security.bindings(
 uid uuid primary key references public.team_members(user_id), factor uuid,
 ticket bytea, deadline timestamptz, new_factor_after timestamptz not null default '-infinity', cutoff timestamptz not null default '-infinity',
 check((ticket is null)=(deadline is null))
);
create table mt_security.devices(
 id uuid primary key default gen_random_uuid(), uid uuid not null references mt_security.bindings,
 digest bytea not null, label text not null, registered timestamptz not null default clock_timestamp(),
 revoked timestamptz,unique(uid,digest),unique(id,uid)
);
create table mt_security.sessions(
 sid uuid primary key, uid uuid not null references mt_security.bindings,
 started timestamptz not null, activity timestamptz not null default clock_timestamp(),
 device uuid, revoked timestamptz, closed_by uuid,
 foreign key(device,uid) references mt_security.devices(id,uid)
);
create index on mt_security.sessions(uid,activity desc);
create index on mt_security.sessions(device) where revoked is null;
create table mt_security.events(
 at_time timestamptz not null default clock_timestamp(), actor uuid, subject uuid,
 operation text not null, target uuid, operator_reference text
);
revoke all on all tables in schema mt_security from public,anon,authenticated,service_role;
-- Operator-only enrollment and recovery. Never return a voucher via a team RPC.
create function mt_security.issue(p_user text,p_reference text,p_recovery boolean default false)
returns text language plpgsql set search_path='' as $$
declare who uuid; token text:=replace(gen_random_uuid()::text,'-','')||replace(gen_random_uuid()::text,'-','');
begin
 if nullif(trim(p_reference),'') is null or p_recovery is null then raise exception 'Approval reference required'; end if;
 select user_id into strict who from public.team_members where username=p_user;
 insert into mt_security.bindings(uid) values(who) on conflict do nothing;
 perform 1 from mt_security.bindings where uid=who for update;
 if not p_recovery and exists(select from mt_security.bindings where uid=who and factor is not null)
 then raise exception 'Already enrolled'; end if;
 if p_recovery then
  update mt_security.sessions set revoked=clock_timestamp() where uid=who and revoked is null;
  update mt_security.devices set revoked=clock_timestamp() where uid=who and revoked is null;
 end if;
 update mt_security.bindings set factor=null,ticket=sha256(convert_to(token,'UTF8')),
  new_factor_after=case when p_recovery then clock_timestamp() else new_factor_after end,
  cutoff=clock_timestamp(),deadline=clock_timestamp()+interval '30 minutes' where uid=who;
 insert into mt_security.events(subject,operation,operator_reference) values
  (who,case when p_recovery then 'recovery' else 'enrollment' end,session_user||'/'||p_reference);
 return token;
end $$;

create function mt_security.sid() returns uuid language sql stable set search_path='' as $$
 select nullif(auth.jwt()->>'session_id','')::uuid
$$;
create function mt_security.live(who uuid,session_id_in uuid,step_up boolean)
returns boolean language sql stable security definer set search_path='' as $$
 select exists(
 select from mt_security.sessions s
 join mt_security.bindings b on b.uid=s.uid
 join public.team_members m on m.user_id=b.uid
 join auth.sessions a on a.id=s.sid and a.user_id=s.uid and a.factor_id=b.factor
 join auth.mfa_factors f on f.user_id=b.uid and f.id=b.factor
 join auth.mfa_amr_claims am on am.session_id=a.id and am.authentication_method='totp'
 where s.uid=who and s.sid=session_id_in and a.aal='aal2' and f.status='verified' and f.factor_type='totp'
 and (m.username,m.role) in (('admin','admin'),('sree','staff'),('subi','staff'))
 and s.revoked is null and s.started>b.cutoff and a.created_at=s.started
 and (a.not_after is null or a.not_after>statement_timestamp())
 and s.started>statement_timestamp()-interval '8 hours'
 and s.activity>statement_timestamp()-interval '15 minutes'
 and (not step_up or am.updated_at>statement_timestamp()-interval '5 minutes')
 and (s.device is null or exists(select from mt_security.devices d where d.id=s.device and d.uid=who and d.revoked is null)))
$$;
create function public.mt_active(p_fresh boolean default false) returns boolean
language sql stable security definer set search_path='' as $$
 select coalesce(auth.jwt()->>'aal'='aal2' and (auth.jwt()->>'exp')::bigint>extract(epoch from statement_timestamp())
 and exists(select from jsonb_array_elements(auth.jwt()->'amr') a where a->>'method'='totp'
   and (not p_fresh or (a->>'timestamp')::bigint>extract(epoch from statement_timestamp())-300))
 and mt_security.live(auth.uid(),mt_security.sid(),p_fresh),false)
$$;
create function mt_security.require_session(fresh boolean) returns void language plpgsql set search_path='' as $$
begin
 if not public.mt_active(false) then raise exception 'Sign in with MFA' using errcode='42501'; end if;
 if fresh and not public.mt_active(true) then raise exception 'Fresh MFA required' using errcode='42501'; end if;
end $$;
-- The password stage exposes only the current account's own challenge instructions.
create function public.mt_login() returns jsonb language sql stable security definer set search_path='' as $$
 select jsonb_build_object('username',m.username,'factor',b.factor,
 'enrollment',b.ticket is not null and b.deadline>statement_timestamp() and a.created_at>b.cutoff,
 'active',public.mt_active(false),'fresh',public.mt_active(true))
 from public.team_members m join auth.sessions a on a.user_id=m.user_id
 left join mt_security.bindings b on b.uid=m.user_id
 where m.user_id=auth.uid() and a.id=mt_security.sid() and a.created_at>statement_timestamp()-interval '8 hours'
 and (a.not_after is null or a.not_after>statement_timestamp())
 and not exists(select from mt_security.sessions s where s.sid=a.id and
 (s.revoked is not null or s.activity<=statement_timestamp()-interval '15 minutes'))
$$;
create function public.mt_activate(p_ticket text default null,p_device_hash text default null,p_label text default null)
returns boolean language plpgsql security definer set search_path='' as $$
declare who uuid:=auth.uid(); a auth.sessions; b mt_security.bindings; d uuid; prev mt_security.sessions;
begin
 select * into b from mt_security.bindings where uid=who for update;
 if not found then raise exception 'Enrollment approval required' using errcode='42501'; end if;
 select * into a from auth.sessions where id=mt_security.sid() and user_id=who and aal='aal2';
 if not found or a.created_at is null or a.created_at<=b.cutoff or a.created_at<=clock_timestamp()-interval '8 hours'
 or auth.jwt()->>'aal' is distinct from 'aal2' then raise exception 'Invalid session' using errcode='42501'; end if;
 select * into prev from mt_security.sessions where sid=a.id for update;
 if found and not public.mt_active(false) then raise exception 'Session closed' using errcode='42501'; end if;
 if b.factor is null then
  if b.deadline is null or b.deadline<=clock_timestamp() or b.ticket is distinct from sha256(convert_to(trim(p_ticket),'UTF8'))
    or not exists(select from auth.mfa_factors where id=a.factor_id and user_id=who and created_at>b.new_factor_after and status='verified' and factor_type='totp')
  then raise exception 'Enrollment approval required' using errcode='42501'; end if;
  update mt_security.bindings set factor=a.factor_id,ticket=null,deadline=null where uid=who;
  insert into mt_security.events(actor,subject,operation,target) values(who,who,'bound',a.factor_id);
 elsif b.factor is distinct from a.factor_id then raise exception 'Factor mismatch' using errcode='42501';
 end if;
 d:=prev.device;
 if p_device_hash is not null and d is null then
  if p_device_hash !~ '^[a-f0-9]{64}$' then raise exception 'Invalid device'; end if;
  select id into d from mt_security.devices where uid=who and digest=decode(p_device_hash,'hex') and revoked is null for update;
  if d is null and nullif(btrim(p_label),'') is not null then
   insert into mt_security.devices(uid,digest,label) values(who,decode(p_device_hash,'hex'),left(btrim(p_label),60)) returning id into d;
   insert into mt_security.events(actor,subject,operation,target) values(who,who,'trusted',d);
  end if;
 end if;
 insert into mt_security.sessions(sid,uid,started,device) values(a.id,who,a.created_at,d)
 on conflict(sid) do update set device=excluded.device,activity=clock_timestamp() where mt_security.sessions.revoked is null;
 perform mt_security.require_session(true);
 insert into mt_security.events(actor,subject,operation,target) values(who,who,'verified',a.id);
 return d is not null;
end $$;
create function public.mt_status(p_touch boolean default false) returns jsonb
language plpgsql security definer set search_path='' as $$
declare s mt_security.sessions;
begin
 perform mt_security.require_session(false);
 if p_touch then
  update mt_security.sessions set activity=clock_timestamp() where sid=mt_security.sid()
  and revoked is null and activity>clock_timestamp()-interval '15 minutes' and started>clock_timestamp()-interval '8 hours';
  if not found then raise exception 'Expired' using errcode='42501'; end if;
 end if;
 select * into strict s from mt_security.sessions where sid=mt_security.sid();
 return jsonb_build_object('session',s.sid,'fresh',public.mt_active(true),
 'expires',least(s.activity+interval '15 minutes',s.started+interval '8 hours'));
end $$;
create function public.mt_monitor() returns jsonb language plpgsql security definer set search_path='' as $$
declare who uuid:=auth.uid(); admin boolean;
begin
 perform mt_security.require_session(false);
 select role='admin' into admin from public.team_members where user_id=who;
 return jsonb_build_object('sessions',coalesce((select jsonb_agg(jsonb_build_object(
 'id',s.sid,'user',m.username,'started',s.started,'activity',s.activity,'current',s.sid=mt_security.sid(),
 'device',d.label) order by s.activity desc) from mt_security.sessions s join public.team_members m on m.user_id=s.uid
 left join mt_security.devices d on s.device=d.id where (admin or s.uid=who) and mt_security.live(s.uid,s.sid,false)),'[]'::jsonb),
 'devices',coalesce((select jsonb_agg(jsonb_build_object('id',d.id,'user',m.username,'label',d.label,'since',d.registered))
 from mt_security.devices d join public.team_members m on m.user_id=d.uid where (admin or d.uid=who) and d.revoked is null),'[]'::jsonb));
end $$;
create function public.mt_revoke(p_kind text,p_target uuid) returns void language plpgsql security definer set search_path='' as $$
declare who uuid:=auth.uid(); admin boolean; subject_id uuid;
begin
 if p_target is null or p_kind is null then raise exception 'Invalid target'; end if;
 perform mt_security.require_session(not (p_kind='session' and p_target=mt_security.sid()));
 select role='admin' into admin from public.team_members where user_id=who;
 if p_kind='device' then
  update mt_security.devices set revoked=clock_timestamp() where id=p_target and (admin or uid=who) and revoked is null returning uid into subject_id;
  update mt_security.sessions set revoked=clock_timestamp(),closed_by=who where device=p_target and uid=subject_id and revoked is null;
 elsif p_kind='session' then
  update mt_security.sessions set revoked=clock_timestamp(),closed_by=who where sid=p_target and (admin or uid=who) and revoked is null returning uid into subject_id;
 end if;
 if subject_id is null then raise exception 'Access denied' using errcode='42501'; end if;
 insert into mt_security.events(actor,subject,operation,target) values(who,subject_id,'revoke_'||p_kind,p_target);
end $$;

revoke all on all functions in schema mt_security from public,anon,authenticated,service_role;
do $$ declare f regprocedure; begin
 for f in select oid::regprocedure from pg_proc where pronamespace='public'::regnamespace
 and proname in ('mt_login','mt_active','mt_status','mt_activate','mt_revoke','mt_monitor') loop
  execute format('revoke all on function %s from public,anon,service_role',f);
  execute format('grant execute on function %s to authenticated',f);
 end loop;
end $$;
notify pgrst,'reload schema';
commit;
