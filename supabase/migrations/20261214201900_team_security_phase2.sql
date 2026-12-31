-- Release candidate for the verified pre-Phase-2 schema. Apply once.
begin;
set local lock_timeout='5s';
set local search_path=pg_catalog,public;
-- Fail before changes if the reviewed CRM routine baseline has drifted.
do $$
declare changed text;
begin
 select string_agg(expected.name,', ') into changed from (values
    ('accept_team_booking_price','8be34e2f5782893d32d2c37be1d8f8cd7f4584942b0c9c2d6b5e82c02004c364'),
    ('allocate_team_financial_reference','c7dc68765c5eac0c23d3a6fdca8f973d0720560d54dffd51ca9963e1cfbc43d4'),
    ('allocate_team_test_enquiry_reference','5da76aec67842c0536df23ffeed127de881ac890f2cbc6b2a750003dcf1912de'),
    ('approve_team_profit_release','7b8815befd2104ea1392b1d9b63ccc8132b450c43cc940e841fad3d8be2a26b3'),
    ('assert_team_posted_finance','a9fe55d2d62f81b799ba216cde0e456f552ddb958be5f4943a9bd6d4e4b5539f'),
    ('assign_team_financial_entry_reference','b87e3224ddf1e34a57a5b010e1a15fb5e08c53ec7b271bbc44d815dcdb7568b3'),
    ('assign_team_query_reference','ab659ddfbe49cf52149eed75f7f5b88252adf64e455ac4acc7f4d9f4f8dfdb58'),
    ('assign_team_vendor_payment_reference','3a9b114366ef628472050d22fcd43ef007091c6832303076fc85a06936ea01ca'),
    ('attest_team_distribution_cash','7b50a15f9e9ddf7b2ac20d0083e76619c886a3b8e316335fbf5b7e293993b920'),
    ('confirm_team_business_bank_opening','973395291a971ca07c27dbe55fe1f03a805e0b409d8adb1338fcafd80b3549b2'),
    ('consume_team_request_limit','9cb524cf7849fb7c364127b3f1a850eef4596e6bc83af193569971f7a88711c2'),
    ('generate_team_customer_tax_invoice','6afd2346f91e7dc313864a1753c8d45c03b7d7a8a7ebafaefce0d14aef0bbe08'),
    ('get_existing_collection_receipts','a667c1a307942552f39b54c5f39ce991c944c4f4a02a797fc1117ecf5e30d230'),
    ('get_shared_itinerary','2df9e6ca017393bbb93600f46d6c203e50f1ccce9987e68586891f3b531f994d'),
    ('get_team_agreed_financial_summary','dc040e7302977ec730d350af794f90b522325f68ee049e8fb6b6260087887bd8'),
    ('get_team_booking_profit_release','130e3d39dd815d179dc1cf6d8ad62e40ca1c38d288253cf60f33575c3dc5ddf9'),
    ('get_team_business_bank_workspace','5ecf1d847af9c4f530584e83536a0230eb5fa2344c63e0c7e420c41a9ce5381a'),
    ('get_team_customer_collections','2a6a01382e86dbafe441fb09fdcc5409f56aba6fb6f521dd86153e9a0c6b5721'),
    ('get_team_finance_workspace','287ffe6319acc0957891b2534fdf6decd252186da10511510d080271ca9db87c'),
    ('get_team_posted_finance','6c19779102f599b2ecef229572ab77c3efece28ab5c5884d87c2de0b9d161f57'),
    ('get_team_statutory_register','48af94572b29c6d0ad888f458a9d3e283f74777e2bdc85205e0a38f1b001a841'),
    ('guard_team_booking_workflow','a1964d1dc71ade7c376b0d15eecf4fea62b8a3bf58918a4bdce8a2e93fd5178f'),
    ('guard_team_confirmed_price','331b8d5e53637852568cb2602901aeeff825e8dd6422c2fcf9df588261aee307'),
    ('guard_team_publication','08d04e884fb07b30456b7d4b72358e8e9de0f065ce01d1f5e99ffa66e2338726'),
    ('guard_team_published_accepted_price','9f2f7f54ea5e6be154b77405cf80d76450132d27380dd087383acf1f0ee2b425'),
    ('guard_team_quote_publication_trip_type','8a4f14bcb46fb62130091115ba6a8b891167370c20a2e94bde45fcf728ab55c9'),
    ('guard_team_reversed_receipt_issuance','3ef2156b1fe1e4aa042b38aa683ae8c15522dbe00cde03c2faf401de9670242c'),
    ('guard_team_tcs_certificate_period','8b72e6cc25dcb6066d6dd878524594e258166a5837a031343ce384a0f58406da'),
    ('guard_team_trip_workflow','628a677937069ac3579db6014ba3472fafa1aedf65bbb5892170929c2d8e9207'),
    ('guard_team_verified_draft_publication','9a37465e2b1febebbf8fb57f521b01d6be752da70f7b70e7c3e0f16290ba512b'),
    ('is_team_admin','119d095774745353811a4769a55aded8a351cde5143fea2b68809aff0330c6cc'),
    ('issue_team_receipt','aaeb7ef3e61b651c2e989f11f4fb7a1c57a76a0a802ac606619b39d538d844ed'),
    ('itinerary_public_revision','cf9adad7197f6f831a7aaa17eb06f68842d581e25b8247807bad0c9d33fc05c8'),
    ('lock_itinerary_enquiry','81d1cec1bd2b46e710765c293cada6da2a68199011df4ac2ac54f220daea8f6e'),
    ('lock_team_cash_posting','5896f02eb4919033444eb4bc384aa866346148b3ca223df14ab93eb78dc79ac1'),
    ('post_team_verified_booking_price','8898b52dcc56f20f472c229af93ba6dfa3544c5e1fa01c3da35b59c6b4158f46'),
    ('project_itinerary_json','7f38eb4ce432fbda618165429512426dd06915176b15697ae76feb7575b244af'),
    ('public_itinerary_snapshot','1a94f2ad2e913d0d3afbdf624f00ab8f9ffa1b46fcaec111955f517b52ff6362'),
    ('publish_team_itinerary','6c466e79d95cfd1b44b0a7eb073c44b155268a47c9b191c5c1a469929334dd76'),
    ('record_team_business_bank_entry','ce408dfe83cc9baed8b90b3a05094cf21848a28b773a8a77ccaa4259d346322d'),
    ('record_team_commercial_acceptance','572a50aca3244dedc21fcfa790d2e72b2784f966395a388dcb761206787b5c07'),
    ('record_team_customer_collection','c3111eafd803f8ca813c735edd7daa5b803a1c642d6b7c32bc64669d6cd28cef'),
    ('record_team_financial_transaction','9102bb91d9a416d22af0512f2cc3e9f48e0f0149363a794f9c697018bd415b93'),
    ('record_team_posted_finance_event','4cbdd8ea6454e1e541f03f3eb9be3f42f3a2f3b59607afbf7b90413005662d63'),
    ('register_team_statutory_document','6a7871cfbd73f790463f454d71ba50fb693c0375966c6d8dcf3117656737f3a1'),
    ('reject_team_accepted_price_change','c3087974235a2ab6dccf8dc4cde266b879f08df3585bfd666ee299400717ea09'),
    ('require_current_trip_type_for_publication','f2772d1ea85bd01bd8553fa3479191a151193ce6c94318a9db4f4218d4edc6f4'),
    ('require_new_team_query_trip_type','124d9eeda4bf9aa3409cc44829ab9348827c8d5f879aa1a69468dc82be257f05'),
    ('require_team_finance_admin','4d0a6c609ba799832ef428152629e191d4a8068a6afec43434153a6276e492d8'),
    ('reverse_team_financial_transaction','4191e40f3bb2002215bdef8e3bf418795bf8aed1ada8f1a59dcbf90e499b2291'),
    ('reverse_team_posted_finance_event','895c53d1adfd38420a313f6200ee6721d169bb00d8483dbe8093725e4cc268cf'),
    ('review_team_business_bank_row','0e83cd69445796123daf62f542051f3dae49702dc2c4173db559e39aa60417d0'),
    ('save_team_business_bank_qr','108a0f24ea2fa991604ac636d2567e64456b2fbc80047844c97a3f4236007457'),
    ('save_team_supplier_document','b9954e72f4305a2eb9d2ec8f1304ea50b72b8012844c8574aa41a8fc95ef0f74'),
    ('save_team_supplier_tax_invoice','f50db3121d53df71c1206f2651fa9774024eeb89411d97aba5a7f75c217e7d8f'),
    ('select_team_preferred_quote','f9a6226761d3e351574acf07867150c4f00aaef46705d870d5ad25786d7d6362'),
    ('take_team_enquiry_continuation','69973cc016780c7c7c8634a317b43d5c3327e2ca6b05341cc09c6ea40ceba008'),
    ('team_booking_finance','cbf33b3e2146236fd184ba8414977c28fe06d6496f4942a2778b5025a621ea9c'),
    ('team_booking_release_state','62d28c90db985e639f986e5da5943545c27846d37f6711b018cc438dbc23dfea'),
    ('team_booking_tcs_cash','a33fc9b335136fd39a68fc310426fad9842fcd83a38b9e0585a482070d6901fe'),
    ('team_calculate_profit_candidate','de5523105d508a665bd5a9153d5935eb3123426a173a5fbe1c00f8577e660669'),
    ('team_cash_reference_used','65fd5b5f835b5f18c296a70765f8fc8c3ce746f830e9441aab20790b0c2d7905'),
    ('team_directory_is_admin','119d095774745353811a4769a55aded8a351cde5143fea2b68809aff0330c6cc'),
    ('team_gst_correction_pending','032bc5dcb37b70480b6a4bd2ac6544fe1d8397d51946c3fd452b5d5819d420f9'),
    ('team_operating_finance_workspace','a6e3f2e6408e2f454515acc534ba49b1ac2058bb45d4706641bc228e7358238a'),
    ('team_posted_finance_state','04f002a42a11a773a264f52fc6a264c47f58a2c28810ab613dab32ad69e809af'),
    ('team_prior_profit_candidate','d2fa22f4efd84847c8e1adf67e2b73a9ebe0a70b748310a1df4f2a0673419973'),
    ('team_prior_profit_review_ledger','790f129d0cd5d59d227ddb8f0960342b7ad62a02bc969b6eec845543c4724570'),
    ('team_profit_allocations','3b50395d397400c71e7af71565a0b58db135f346cbf79edc4f2ce909b53861c3'),
    ('team_profit_cash_basis','90627230f4b4d75710cc37f8559f05f0a155c4d5cb527d79db9773faa63d3fe7'),
    ('team_profit_cash_position','314dc4c175d2aef9bbb9809bbdec5827fd3fee7d115c48313bf24ae0dd0668cd'),
    ('team_profit_release_basis','bf6ee8dc51995b06a47f6065546c6edd2afe0989b5047d79fc6278cb25ef64a6'),
    ('team_profit_review_ledger','a4056d54fba9a034385f415fe97f12dd2f3313d9a23538f25a5dd00bf183d524'),
    ('team_record_operating_transaction','ca96d281b49924ca591b5bf8f8b0962e006861cc63f117b4ddc30ec3d785b387'),
    ('team_split_approved_profit','9739c214a28ac2cabd4294bcacd0ffb7abab63558cb2b1dd8b29d45dfea5556c'),
    ('team_tax_invoice_account','61b80d0fe15996137e0dc0f1eddf8f9d44a58ec8cc56380dfd357b43dbb627dd'),
    ('touch_team_quote_revision','cf5c513c623d9c8986c887c051c3a867e572e422d4f5ed8acdc5a6515591bd38'),
    ('unpublish_team_itinerary','a2d20e7e9afa573084c89b47915f1a73b737d1f234447e9021c5c24355fac9fb'),
    ('void_team_business_bank_entry','bee75a40c41311ad1af4f5493270915563e7bd7d28b710b892436a8c2c4672df')
 ) expected(name,digest)
 where (select count(*) from pg_proc p where p.pronamespace='public'::regnamespace and p.proname=expected.name)<>1
 or not exists(select from pg_proc p where p.pronamespace='public'::regnamespace and p.proname=expected.name
    and encode(sha256(convert_to(p.prosrc,'UTF8')),'hex')=expected.digest);
 if changed is not null then raise exception 'Review changed CRM functions before release: %',changed; end if;
 if exists(select from storage.buckets where id in ('team-supplier-tax-invoices','team-statutory-documents') and public)
 then raise exception 'Private bucket configuration required'; end if;
end $$;
create or replace function public.is_team_admin() returns boolean
language sql stable security definer set search_path='' as $$
 select exists(select 1 from public.team_members
   where user_id=auth.uid() and username='admin' and role='admin')
$$;
create function public.phase2_owner(who uuid) returns boolean
language sql stable security definer set search_path='' as $$
 select public.is_team_admin() or exists(
   select 1 from public.team_members where user_id=auth.uid() and user_id=who
   and username in ('sree','subi') and role='staff')
$$;
create function public.phase2_query(q uuid) returns boolean
language sql stable security definer set search_path='' as $$
 select exists(select 1 from public.team_queries where id=q and public.phase2_owner(owner_id))
$$;
revoke all on function public.phase2_owner(uuid),public.phase2_query(uuid) from public,anon;
grant execute on function public.phase2_owner(uuid),public.phase2_query(uuid) to authenticated;

-- Restrictive policies intersect the already approved permissive policies.
alter table public.team_queries enable row level security;
create policy phase2_own on public.team_queries as restrictive for all to authenticated
 using (public.phase2_owner(owner_id)) with check (public.phase2_owner(owner_id));
create policy phase2_directory on public.team_members as restrictive for select to authenticated
 using (public.phase2_owner(user_id));
revoke insert,update,delete,truncate on public.team_members from public,anon,authenticated;

create function public.phase2_protect_assignment() returns trigger language plpgsql
security definer set search_path='' as $$
begin
 if tg_op='UPDATE' and old.owner_id is distinct from new.owner_id then
   perform public.require_team_finance_admin();
 end if;
 if not public.phase2_owner(new.owner_id) then
   raise exception 'Access denied' using errcode='42501';
 end if;
 return new;
end $$;
create trigger phase2_assignment before insert or update of owner_id on public.team_queries
 for each row execute function public.phase2_protect_assignment();

do $$
declare t text;
begin
 foreach t in array array['team_query_travel_details','team_vendor_quotes','team_shared_itineraries',
   'team_customer_billing_details','team_booking_finance','team_collections','team_payments',
   'team_client_tax_invoices','team_statutory_booking_documents','team_commercial_acceptances',
   'team_accepted_booking_prices','team_posted_finance_events','team_authorized_price_reviews']
 loop
   execute format('alter table public.%I enable row level security',t);
   execute format('revoke all on public.%I from public, anon',t);
   execute format('create policy phase2_scope on public.%I as restrictive for all to authenticated
    using (public.phase2_query(query_id)) with check (public.phase2_query(query_id))',t);
 end loop;
end $$;

-- Enforce at write time even for RPCs running under a definer role.
create function public.phase2_admin_write() returns trigger language plpgsql
security definer set search_path='' as $$
begin
 perform public.require_team_finance_admin();
 if tg_op='DELETE' then return old; end if;
 return new;
end $$;
create function public.phase2_immutable() returns trigger language plpgsql
set search_path='' as $$
begin
 raise exception 'Posted records are immutable. Use a compensating entry.' using errcode='42501';
end $$;
do $$
declare t text;
begin
 foreach t in array array['team_members','team_authorized_tax_reviewers','team_booking_finance',
   'team_profit_release_approvals','team_profit_cash_attestations','team_distribution_postings',
   'team_finance_reversals','team_posted_finance_reversals','team_business_bank_voids',
   'team_business_bank_reviews','team_supplier_documents','team_audit_documents','team_finance_correction_log']
 loop
   execute format('create trigger phase2_admin before insert or update or delete on public.%I
     for each row execute function public.phase2_admin_write()',t);
 end loop;
 foreach t in array array['team_collections','team_payments','team_financial_entries',
   'team_finance_reversals','team_posted_finance_events','team_posted_finance_reversals',
   'team_distribution_postings','team_profit_release_approvals','team_profit_cash_attestations',
   'team_audit_documents','team_finance_correction_log','team_supplier_documents','team_business_bank_opening',
   'team_business_bank_entries','team_business_bank_voids','team_client_tax_invoices',
   'team_statutory_booking_documents']
 loop
   execute format('revoke update,delete,truncate on public.%I from public,anon,authenticated,service_role',t);
   execute format('create trigger phase2_history before %sdelete or truncate on public.%I
     for each statement execute function public.phase2_immutable()',
     case when t='team_collections' then '' else 'update or ' end,t);
   if t in ('team_collections','team_payments','team_financial_entries','team_posted_finance_events',
      'team_business_bank_entries','team_client_tax_invoices','team_statutory_booking_documents') then
     execute format('create trigger phase2_post before insert on public.%I
       for each row execute function public.phase2_admin_write()',t);
   end if;
 end loop;
end $$;
-- Staff see only their own released incentive amounts. Never accept a recipient argument.
create function public.phase2_my_incentives()
returns table (posted_on date, amount numeric) language sql stable security definer set search_path='' as $$
 select e.transaction_date,e.amount from public.team_active_posted_entries e
 join public.team_distribution_postings d on d.entry_id=e.id
 join public.team_members m on m.user_id=auth.uid()
 where m.role='staff' and m.username in ('sree','subi')
 and e.kind='profit_distribution' and d.source='approved_profit'
 and e.counterparty=case m.username when 'sree' then 'Sree' when 'subi' then 'Subi' end
$$;
revoke all on function public.phase2_my_incentives() from public,anon;
grant execute on function public.phase2_my_incentives() to authenticated;
revoke all on function public.phase2_admin_write(),public.phase2_immutable(),
 public.phase2_protect_assignment() from public,anon,authenticated;

-- Keep existing registered-file checks. Do not change cover access or public sharing.
create policy phase2_private_finance on storage.objects as restrictive for all to authenticated
 using (bucket_id not in ('team-statutory-documents','team-supplier-tax-invoices') or public.is_team_admin())
 with check (bucket_id not in ('team-statutory-documents','team-supplier-tax-invoices') or public.is_team_admin());
create policy phase2_private_anon on storage.objects as restrictive for all to anon
 using (bucket_id not in ('team-statutory-documents','team-supplier-tax-invoices'))
 with check (bucket_id not in ('team-statutory-documents','team-supplier-tax-invoices'));
-- Only the initial issuance may populate a receipt. No replacement or edits.
create function public.phase2_issue_once() returns trigger language plpgsql security definer set search_path='' as $$
begin
 perform public.require_team_finance_admin();
 if old.receipt_snapshot is not null or old.receipt_issued_at is not null
    or new.receipt_snapshot is null or new.receipt_issued_at is null
    or nullif(btrim(new.receipt_number),'') is null
    or (old.receipt_number is not null and old.receipt_number is distinct from new.receipt_number)
    or (to_jsonb(old)-array['receipt_snapshot','receipt_number','receipt_issued_at'])
       is distinct from (to_jsonb(new)-array['receipt_snapshot','receipt_number','receipt_issued_at'])
 then raise exception 'Immutable collection' using errcode='42501'; end if;
 return new;
end $$;
create trigger phase2_receipt before update on public.team_collections
 for each row execute function public.phase2_issue_once();

-- Service-only verified price submission passes an explicit reviewer, not a session cookie.
create function public.phase2_reviewer() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if not exists(select from public.team_members where user_id=new.reviewer and username='admin' and role='admin')
 then raise exception 'Administrator reviewer required' using errcode='42501'; end if;
 return new;
end $$;
create trigger phase2_price_review before insert or update on public.team_authorized_price_reviews
 for each row execute function public.phase2_reviewer();
create trigger phase2_review_history before update or delete or truncate on public.team_authorized_price_reviews
 for each statement execute function public.phase2_immutable();

-- Restrict direct CRM table access and remove maintenance privileges.
do $$
declare t text;
begin
 foreach t in array array[
    'team_accepted_booking_prices',
    'team_agreed_financial_summary',
    'team_audit_documents',
    'team_authorized_price_reviews',
    'team_authorized_tax_reviewers',
    'team_booking_finance',
    'team_business_bank_entries',
    'team_business_bank_opening',
    'team_business_bank_qr',
    'team_business_bank_reviews',
    'team_business_bank_voids',
    'team_client_tax_invoices',
    'team_collections',
    'team_commercial_acceptances',
    'team_customer_billing_details',
    'team_distribution_postings',
    'team_enquiry_reference_continuation',
    'team_finance_correction_log',
    'team_finance_requests',
    'team_finance_reversals',
    'team_financial_entries',
    'team_financial_reference_counters',
    'team_members',
    'team_payments',
    'team_posted_finance_events',
    'team_posted_finance_reversals',
    'team_profit_cash_attestations',
    'team_profit_release_approvals',
    'team_queries',
    'team_query_travel_details',
    'team_reference_counters',
    'team_request_limits',
    'team_shared_itineraries',
    'team_statutory_booking_documents',
    'team_supplier_documents',
    'team_tax_invoice_counters',
    'team_test_enquiry_reference_counters',
    'team_vendor_quotes'] loop
   execute format('alter table public.%I enable row level security',t);
   execute format('revoke all on public.%I from anon,public',t);
   execute format('revoke truncate,references,trigger,maintain on public.%I from authenticated',t);
   if t not in ('team_queries','team_members','team_query_travel_details','team_vendor_quotes',
     'team_shared_itineraries','team_customer_billing_details','team_commercial_acceptances','team_accepted_booking_prices') then
     execute format('create policy phase2_admin_only on public.%I as restrictive for all to authenticated
       using(public.is_team_admin()) with check(public.is_team_admin())',t);
   end if;
 end loop;
end $$;

-- Server-only pricing RPC supplies a verified actor. Require admin for each posted
-- revision, including amendments. Bind the ledger row to that exact first revision.
revoke insert,update,delete,truncate on public.team_booking_finance,public.team_accepted_booking_prices,
 public.team_authorized_price_reviews from public,anon,authenticated,service_role;
create function public.phase2_booking_guard() returns trigger language plpgsql security definer set search_path='' as $$
declare actor uuid;
begin
 if tg_table_name='team_booking_finance' then
   actor:=new.booked_by;
   if not exists(select from public.team_accepted_booking_prices a
      where a.query_id=new.query_id and a.accepted_by=actor and a.revision=1 and a.review_id is not null)
   then raise exception 'Approved price required' using errcode='42501'; end if;
 else
   actor:=new.accepted_by;
   if new.review_id is null then raise exception 'Review required' using errcode='42501'; end if;
 end if;
 if not exists(select from public.team_members where username='admin' and role='admin' and user_id=actor)
    or (auth.uid() is not null and auth.uid()<>actor)
 then raise exception 'Administrator approval required' using errcode='42501'; end if;
 return new;
end $$;
revoke execute on function public.phase2_booking_guard() from public,anon,authenticated;
drop trigger phase2_admin on public.team_booking_finance;
create trigger phase2_booking before insert on public.team_booking_finance for each row execute function public.phase2_booking_guard();
create trigger phase2_price before insert on public.team_accepted_booking_prices for each row execute function public.phase2_booking_guard();
create trigger phase2_history before update or delete or truncate on public.team_booking_finance
 for each statement execute function public.phase2_immutable();
create trigger phase2_history before update or delete or truncate on public.team_accepted_booking_prices
 for each statement execute function public.phase2_immutable();
create table public.team_payment_requests(
 id uuid primary key, query_id uuid not null references public.team_queries(id) on delete restrict,
 requester uuid not null references public.team_members(user_id) on delete restrict,
 body jsonb not null check(jsonb_typeof(body)='object' and (body->>'query_id')::uuid=query_id),
 created_at timestamptz not null default clock_timestamp(),
 status text not null default 'pending' check(status in ('pending','approved','rejected')),
 decided_by uuid references public.team_members(user_id),decided_at timestamptz,
 check((status='pending' and decided_by is null and decided_at is null) or
 (status<>'pending' and decided_by is not null and decided_at is not null)));
alter table public.team_payment_requests enable row level security;
revoke all on public.team_payment_requests from public,anon,authenticated,service_role;
create unique index team_payment_pending_reference on public.team_payment_requests(query_id,lower(trim(body->>'reference'))) where status='pending';
create trigger phase2_history before delete or truncate on public.team_payment_requests
 for each statement execute function public.phase2_immutable();
create function public.phase2_decision() returns trigger language plpgsql security definer set search_path='' as $$
begin
 perform public.require_team_finance_admin();
 if old.status<>'pending' or new.status='pending' or new.decided_by is distinct from auth.uid()
 or (new.id,new.query_id,new.requester,new.body,new.created_at) is distinct from (old.id,old.query_id,old.requester,old.body,old.created_at)
 then raise exception 'Immutable request' using errcode='42501'; end if;
 return new;
end $$;
create trigger phase2_decision before update on public.team_payment_requests for each row execute function public.phase2_decision();
-- Keep the legacy response for administrators. Staff get only customer-facing fields.
create or replace function public.get_team_customer_collections(p_query_id uuid)
returns jsonb language plpgsql stable security definer set search_path='' as $$
declare ledger jsonb; admin boolean := public.is_team_admin(); result jsonb;
begin
 if not public.phase2_query(p_query_id) or not exists(select from public.team_queries where id=p_query_id and not is_test)
 then raise exception 'Access denied' using errcode='42501'; end if;
 ledger:=public.team_posted_finance_state(p_query_id);
 select jsonb_build_object(
   'can_post',admin,
   'bookings',case when q.status in ('Draft','Shared','Confirmed') then
     jsonb_build_array(jsonb_build_object('id',q.id,'reference',q.reference,'customer_name',q.customer_name)) else '[]'::jsonb end,
   'collections',coalesce((select jsonb_agg(case when admin then to_jsonb(c) else jsonb_build_object(
      'id',c.id,'query_id',c.query_id,'payment_date',c.payment_date,'amount',c.amount,'payment_mode',c.payment_mode,
      'transaction_reference',right(c.transaction_reference,4)) end order by c.payment_date,c.id)
      from public.team_active_posted_collections c where c.query_id=q.id),'[]'::jsonb),
   'ledger',case when admin then ledger else jsonb_build_object('customer_payable',ledger->'customer_payable',
     'collected',ledger->'collected','refunded',ledger->'refunded','supplier_invoices','[]'::jsonb) end,
   'requests',coalesce((select jsonb_agg(jsonb_build_object('id',r.id,'status',r.status,'amount',r.body->>'amount',
     'date',r.body->>'date') order by r.created_at desc) from public.team_payment_requests r
     where r.query_id=q.id and r.requester=auth.uid()),'[]'::jsonb))
 into result from public.team_queries q where q.id=p_query_id;
 return result;
end $$;

-- Never expose internal projections through accepted-price table reads.
create policy phase2_price_admin on public.team_accepted_booking_prices as restrictive for select to authenticated
 using(public.is_team_admin());
create function public.team_customer_price_history(p_query_id uuid)
returns table(id uuid,quote_id uuid,revision integer,trip_type text,accepted_at timestamptz,
 option jsonb, price jsonb, financial jsonb, agreement_reference text)
language plpgsql stable security definer set search_path='' as $$
declare admin boolean:=public.is_team_admin();
begin
 if not public.phase2_query(p_query_id) then raise exception 'Access denied' using errcode='42501'; end if;
 return query select a.id,a.quote_id,a.revision,a.trip_type,a.accepted_at,
 case when admin then a.option else jsonb_build_object('id',a.option->'id','name',a.option->'name',
 'hotels',coalesce(public.public_itinerary_snapshot(jsonb_build_object('options',jsonb_build_array(a.option)))#>'{options,0,hotels}','[]'::jsonb)) end,
 case when admin then a.price else public.public_itinerary_snapshot(
   jsonb_build_object('options',jsonb_build_array(jsonb_build_object('prices',a.price))))#>'{options,0,prices}' end,
 case when admin then a.financial end,case when admin then a.agreement_reference end
 from public.team_accepted_booking_prices a where a.query_id=p_query_id order by a.revision desc;
end $$;

-- Submissions and decisions are separate from ledger idempotency records.
create function public.submit_team_payment_request(p_id uuid,p_body jsonb) returns uuid
language plpgsql security definer set search_path='' as $$
declare q uuid; normalized jsonb; paid date; gst numeric; tcs numeric;
begin
 if public.is_team_admin() or not public.phase2_owner(auth.uid()) then raise exception 'Staff required' using errcode='42501'; end if;
 if p_id is null or jsonb_typeof(p_body) is distinct from 'object' or octet_length(p_body::text)>6000 then
   raise exception 'Invalid request' using errcode='22023'; end if;
 if exists(select from jsonb_each(p_body) e where jsonb_typeof(e.value)<>'string' or e.key not in
 ('query_id','date','amount','party','account','reference','mode','purpose','gst','tcs','invoice'))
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
 insert into public.team_payment_requests(id,query_id,requester,body) values(p_id,q,auth.uid(),normalized)
 on conflict(id) do nothing;
 if not exists(select from public.team_payment_requests where id=p_id and requester=auth.uid() and body=normalized)
 then raise exception 'Different request details' using errcode='23505'; end if;
 return p_id;
end $$;

create function public.pending_team_payments() returns jsonb language plpgsql stable security definer set search_path='' as $$
begin
 perform public.require_team_finance_admin();
 return coalesce((select jsonb_agg(jsonb_build_object('id',r.id,'booking',q.reference,'customer',q.customer_name,
 'requester',m.username,'body',r.body,'current_owner',q.owner_id=r.requester) order by r.created_at,r.id)
 from public.team_payment_requests r join public.team_queries q on q.id=r.query_id
 join public.team_members m on m.user_id=r.requester where r.status='pending'),'[]'::jsonb);
end $$;

create function public.decide_team_payment(p_id uuid,p_approve boolean) returns text
language plpgsql security definer set search_path='' as $$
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
   perform public.record_team_financial_transaction(p_id,'collection',r.body);
 end if;
 update public.team_payment_requests set status=decision,decided_by=auth.uid(),decided_at=clock_timestamp() where id=p_id;
 return decision;
end $$;
revoke all on function public.get_team_customer_collections(uuid),public.team_customer_price_history(uuid),
 public.submit_team_payment_request(uuid,jsonb),public.pending_team_payments(),public.decide_team_payment(uuid,boolean)
 from public,anon,service_role;
grant execute on function public.get_team_customer_collections(uuid),public.team_customer_price_history(uuid),
 public.submit_team_payment_request(uuid,jsonb),public.pending_team_payments(),public.decide_team_payment(uuid,boolean)
 to authenticated;

-- Trigger-only entry points. Invoking a trigger does not need an API grant.
revoke execute on function public.phase2_decision(),public.phase2_reviewer(),public.phase2_issue_once(),
 public.guard_team_confirmed_price(),public.guard_team_published_accepted_price(),
 public.guard_team_quote_publication_trip_type() from public,anon,authenticated;
-- Keep service-only posting paths and the existing login limiter grants untouched.
do $$ begin
 if exists(select from pg_proc where pronamespace='public'::regnamespace and proname in
 ('post_team_verified_booking_price','record_team_commercial_acceptance') and
 (has_function_privilege('authenticated',oid,'execute') or has_function_privilege('anon',oid,'execute')
 or not has_function_privilege('service_role',oid,'execute'))) then raise exception 'Invalid service RPC grants'; end if;
end $$;
notify pgrst,'reload schema';
commit;
