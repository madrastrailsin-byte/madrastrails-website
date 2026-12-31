import type { PostedFinance } from './postedFinance'
import { postedFinanceTotals } from './postedFinance'
import { paise } from './pricingFinance'

export const profitShares = [
  { recipient: 'Company Corpus', percentage: 40 },
  { recipient: 'Gideon', percentage: 20 },
  { recipient: 'Sree', percentage: 20 },
  { recipient: 'Subi', percentage: 20 },
] as const

export function splitApprovedProfit(totalPaise: number) {
  if (!Number.isSafeInteger(totalPaise) || totalPaise < 0) return null
  // Use hundredths of the total and its remainder to stay inside safe integers.
  const whole = Math.floor(totalPaise / 100)
  const fraction = totalPaise % 100
  const allocations = profitShares.map(share => ({
    ...share,
    allocated: whole * share.percentage + Math.floor(fraction * share.percentage / 100),
    remainder: fraction * share.percentage % 100,
  }))
  let leftover = totalPaise - allocations.reduce((sum, share) => sum + share.allocated, 0)
  for (const share of [...allocations].sort((a, b) => b.remainder - a.remainder)) {
    if (leftover === 0) break
    share.allocated += 1
    leftover -= 1
  }
  return allocations.map(({ recipient, percentage, allocated }) => ({ recipient, percentage, allocated }))
}

export function distributableCandidate(ledger: PostedFinance, otherReservesPaise: number) {
  const totals = postedFinanceTotals(ledger, otherReservesPaise)
  const known = (amount: PostedFinance['customer_payable']) =>
    amount !== null && amount !== '' && Number.isFinite(Number(amount)) && Number(amount) >= 0
  if (ledger.gst_correction_pending || !Number.isSafeInteger(otherReservesPaise) || otherReservesPaise < 0 ||
      totals.customerBalance === null || totals.customerBalance > 0 ||
      totals.unallocated !== 0 || !ledger.supplier_complete ||
      ledger.gst_itc_pending_invoices !== 0 || !known(ledger.direct_expenses_due) ||
      totals.cash.reconciledCash === null) return null
  // Excess customer receipts are still held for the customer. They can never
  // enter the 40/20/20/20 base.
  const overpayment = Math.max(0, -totals.customerBalance)
  const available = totals.cash.reconciledCash - overpayment
  return Number.isSafeInteger(available) ? Math.max(0, available) : null
}

export type BookingRelease = {
  approval_id: string | null
  approval_status: 'pending' | 'approved' | 'stale'
  approved_amount: number | null
  actual_distributable: number | null
  projected_profit: number | null
  distributed: number
  payouts: { recipient: string; allocated: number; used: number; available: number }[]
}
export type CorpusPosition = {
  profit_funded: number | null
  profit_spent: number
  profit_available: number | null
  tcs_invoiced_pending: number
  tcs_tax_asset: number
  tcs_utilized: number
  tcs_recovered: number
  tcs_spent: number
  tcs_cash_available: number
  cash_verified_remaining: number | null
  historical_spend_pending: boolean
  payout_reconciliation_pending: boolean
  attestation_id: string | null
}

export function parseRupeeEntry(value: string) {
  if (!/^\d{1,12}(?:\.\d{1,2})?$/.test(value)) return null
  const result = paise(Number(value))
  return Number.isSafeInteger(result) ? result : null
}

export function payoutCapacity(input: {
  source: 'approved_profit' | 'supplier_tcs'
  recipient: string
  release?: BookingRelease
  tcsCash?: number
  cash?: CorpusPosition
}) {
  if (!input.cash?.attestation_id || input.cash.cash_verified_remaining === null ||
      input.cash.historical_spend_pending || input.cash.payout_reconciliation_pending) return null
  const fund = input.source === 'supplier_tcs'
    ? input.recipient === 'Company Corpus' ? input.tcsCash : undefined
    : input.release?.approval_status === 'approved' && input.release.approval_id
      ? input.release.payouts.find(share => share.recipient === input.recipient)?.available : undefined
  return fund === undefined ? null
    : Math.max(0, Math.min(fund, input.cash.cash_verified_remaining))
}
