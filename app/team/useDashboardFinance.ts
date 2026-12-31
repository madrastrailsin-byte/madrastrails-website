'use client'

import { useEffect, useState } from 'react'
import { financeReadError } from './financeReadError'
import type { CorpusPosition } from '@/lib/team/profitRelease'
import type { createSupabaseBrowserClient } from '../../lib/supabase/browser'

type Booking = {
  query_id: string
  booking_date: string
  booked_by: string
  is_personal: boolean
  sales_before_tax: number | null
  customer_payable: number | null
  vendor_payable: number | null
  actual_profit: number | null
}

type Collection = {
  query_id: string
  amount: number
  payment_mode: string
  gst_collected: number | null
  tcs_collected: number | null
  reversed?: boolean
}

type Payment = {
  query_id: string
  amount: number
}

export type AgreedRow = {
  booking_reference: string
  customer: string
  agreed_paise: number
  expense_paise: number
  provision_paise: number
  collected_paise: number
  paid_paise: number
  gst_collected_paise: number | null
  tcs_collected_paise: number | null
  cash_paise: number
  upi_paise: number
  bank_paise: number
}



type Finance = {
  bookings: Booking[]
  collections: Collection[]
  payments: Payment[]
  performance: {
    month: string | null; booked_by: string | null; team: boolean; bookings: number;
    actual_profit: number | null; sales: number | null; margin: number | null
    projected_profit?: number | null; reconciled_bookings?: number; distributed?: number
  }[]
  collectionModes: Record<string, number>
  allocations: { recipient: string; percentage: number; allocated: number | null; used: number; available: number | null }[]
  corpus?: CorpusPosition
  summary: {
    customerPayable: number | null; vendorPayable: number | null
    customerOutstanding: number | null; vendorOutstanding: number | null
    received: number; paid: number
    net_collected?: number; gst_outstanding?: number | null; tcs_outstanding?: number | null
  }
}

export const inr = (n: number) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR', minimumFractionDigits: 0, maximumFractionDigits: 0}).format(n)

export function useDashboardFinance(
  supabase: ReturnType<typeof createSupabaseBrowserClient>,
  enabled: boolean
) {
  const [finance, setFinance] = useState<Finance | null>(null)
  const [financeError, setFinanceError] = useState('')
  const [agreed, setAgreed] = useState<AgreedRow[] | null>(null)

  useEffect(() => {
    if (!enabled) return
    let active = true
    let version = 0

    async function load() {
      const request = ++version
      try {
        const [live, fallback] = await Promise.all([
          supabase.rpc('get_team_finance_workspace'),
          supabase.rpc('get_team_agreed_financial_summary')
        ])

        if (!active || request !== version) return

        setAgreed(
          !fallback.error && Array.isArray(fallback.data) && fallback.data.length
            ? fallback.data as AgreedRow[]
            : null
        )

        setFinance(live.error ? null : live.data as Finance)

        setFinanceError(
          live.error && fallback.error
            ? financeReadError(live.error)
            : ''
        )
      } catch (error) {
        if (active && request === version) {
          setFinanceError(
            error instanceof Error ? error.message : financeReadError()
          )
        }
      }
    }

    const refresh = () => { void load() }
    refresh()
    window.addEventListener('team-finance-posted', refresh)
    return () => {
      active = false
      window.removeEventListener('team-finance-posted', refresh)
    }
  }, [supabase, enabled])

  return enabled ? { finance, financeError, agreed } : { finance: null, financeError: '', agreed: null }
}
