-- Refuse any database lacking both preceding security migrations.
do $$ begin
 if to_regprocedure('mt_security.live(uuid,uuid,boolean)') is null or not exists(select from pg_policies where schemaname='public' and tablename='team_queries' and policyname='phase3_session') or not exists(select from pg_policies where schemaname='public' and tablename='team_queries' and policyname='phase2_own') then raise exception 'Phase 2 and Phase 3 enforcement must be rehearsed first'; end if;
end $$;
-- Run only through rehearsal runner, in a transaction after locking affected tables.
-- Missing structured billing columns were referenced by the UI but absent from the supplied migration.
alter table public.team_customer_billing_details
 add column if not exists address_line_1 text,
 add column if not exists address_line_2 text,
 add column if not exists city text,
 add column if not exists state text,
 add column if not exists postal_code text,
 add column if not exists country text;
-- Refuse unknown types or mixed-field CHECK constraints rather than guessing at live schema.
do $$
declare t text; c record; f text; fields text[];
begin
 for t,fields in select * from (values
  ('team_queries',array['phone','email']),
  ('team_customer_billing_details',array['billing_address','gstin','place_of_supply','address_line_1','address_line_2','city','state','postal_code','country']),
  ('team_query_travel_details',array['departure_state','departure_city','special_requirements'])) as a(t,fields)
 loop
  foreach f in array fields loop
   if not exists(select from information_schema.columns where table_schema='public' and table_name=t and column_name=f and data_type='text') then
    raise exception 'Unexpected protected column type or missing field: %.%',t,f;
   end if;
  end loop;
  for c in select conname,contype, array(select attname::text from pg_attribute where attrelid=conrelid and attnum=any(conkey)) names
   from pg_constraint where conrelid=format('public.%I',t)::regclass and contype in ('c','u','p','f','x')
  loop
   if c.names && fields then
    if c.contype <> 'c' or not c.names <@ fields or cardinality(c.names)<>1 then
     raise exception 'Protected field participates in unaudited constraint: %.%',t,c.conname;
    end if;
    execute format('alter table public.%I drop constraint %I',t,c.conname);
   end if;
  end loop;
  -- Defaults of cleartext values must not create unencrypted rows.
  foreach f in array fields loop execute format('alter table public.%I alter column %I drop default',t,f); end loop;
 end loop;
end $$;
