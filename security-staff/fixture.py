"""Print a rollback-only test for psql -X -v ON_ERROR_STOP=1 on a disposable empty cluster."""
from pathlib import Path

here = Path(__file__).resolve().parent
def extract(pattern, start, end='$$;'):
    src = next((here.parent/'supabase/migrations').glob(pattern)).read_text()
    offset = src.index(start)
    return src[offset:src.index(end,offset)+len(end)]

print((here/'test.sql').read_text().replace('-- HELPERS', '\n'.join([
    extract('*mfa_setup.sql','create function mt_security.sid()', 'end $$;'),
    extract('*phase2.sql','create or replace function public.is_team_admin()'),
    extract('*phase2.sql','create function public.phase2_owner('),
    extract('*phase2.sql','alter table public.team_queries enable row level security;', 'with check (public.phase2_owner(owner_id));'),
    extract('*posted_finance.sql','create or replace function public.require_team_finance_admin()'),
    extract('*bank_accounts.sql','create function public.save_team_business_bank_qr'),
    (here/'staff.sql').read_text()
])))
