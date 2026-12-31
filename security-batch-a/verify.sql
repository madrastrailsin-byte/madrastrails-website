-- Privilege assertions; intentionally abort the entire migration on bypass.
do $$
declare r text; t text; f text;
begin
 foreach r in array array['anon','authenticated'] loop
  foreach f in array array['phone','email'] loop
   if has_column_privilege(r,'public.team_queries',f,'SELECT') or has_column_privilege(r,'public.team_queries',f,'INSERT') or has_column_privilege(r,'public.team_queries',f,'UPDATE') then raise exception 'Contact column privilege bypass'; end if;
  end loop;
  if has_any_column_privilege(r,'public.team_queries','INSERT') then raise exception 'Customer insertion bypass'; end if;
  foreach t in array array['team_customer_billing_details','team_query_travel_details'] loop
   if has_any_column_privilege(r,'public.'||t,'SELECT') or has_any_column_privilege(r,'public.'||t,'INSERT') or has_any_column_privilege(r,'public.'||t,'UPDATE') then raise exception 'Private detail privilege bypass'; end if;
  end loop;
  foreach f in array array['mt_customer_contact(uuid,uuid,uuid)','mt_customer_save(uuid,uuid,uuid,boolean,jsonb)','mt_customer_search_rows(uuid,uuid)','mt_customer_billing_read(uuid,uuid,uuid,boolean)','mt_customer_billing_write(uuid,uuid,uuid,text,jsonb)'] loop
   if has_function_privilege(r,'public.'||f,'EXECUTE') or not has_function_privilege('service_role','public.'||f,'EXECUTE') then raise exception 'Private RPC privilege bypass'; end if;
  end loop;
 end loop;
 if not has_column_privilege('authenticated','public.team_queries','id','SELECT') or not has_column_privilege('authenticated','public.team_queries','status','UPDATE') then raise exception 'Dashboard grants lost'; end if;
end $$;
