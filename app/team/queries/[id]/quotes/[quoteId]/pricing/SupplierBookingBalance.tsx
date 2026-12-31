'use client'

import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import { createSupabaseBrowserClient } from '@/lib/supabase/browser'
import { postedFinanceTotals, type PostedFinance } from '@/lib/team/postedFinance'
import { inr } from '@/app/team/useDashboardFinance'

export default function SupplierBookingBalance() {
  const { id } = useParams<{ id: string }>()
  const [account, setAccount] = useState<(PostedFinance & { query_id: string }) | null>(null)
  useEffect(() => {
    let active = true
    void (async () => {
      try {
        const response = await createSupabaseBrowserClient().rpc('get_team_posted_finance', { p_query_id: id })
        if (active && !response.error) setAccount(response.data ?? null)
      } catch {
        if (active) setAccount(null)
      }
    })()
    return () => { active = false }
  }, [id])
  if (account?.query_id !== id) return <p>Recorded supplier obligations and payments pending ledger access.</p>
  const totals = postedFinanceTotals(account)
  return <p>Verified supplier payable {account.supplier_payable === null ? 'pending' : inr(Number(account.supplier_payable))} ·
    Net supplier payments {inr(Number(account.supplier_paid))} ·
    Outstanding {totals.supplierOutstanding === null ? 'pending' : inr(totals.supplierOutstanding / 100)} ·
    Unallocated payments {totals.unallocated === null ? 'pending' : inr(totals.unallocated / 100)}
  </p>
}
