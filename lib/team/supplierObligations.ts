import { calculateCorpus } from './financialEngine'
import { moneyInput } from './pricingFinance'

export type SupplierPriceBasis = 'exclusive' | 'inclusive' | 'unknown'
export type ItcEligibility = 'full' | 'partial' | 'ineligible' | 'pending'
export type SupplierInvoice = {
  supplier: string
  number: string
  date: string
  gstin: string
  status: 'awaited' | 'received' | 'verified'
  verificationReference: string
}
export const emptySupplierInvoice: SupplierInvoice = {
  supplier: '', number: '', date: '', gstin: '', status: 'awaited', verificationReference: '',
}
export type SupplierTcsEvent = { id: string; reference: string; amount: string; kind: 'verified' | 'utilized' | 'recovered' }

// Actual invoice and payment values come from the ledger. Null is an unknown obligation.
export function supplierOutstanding(payable: number | null, paid: number | null) {
  if (payable === null || paid === null || ![payable, paid].every(n => Number.isSafeInteger(n) && n >= 0)) return null
  return { outstanding: Math.max(0, payable - paid), advance: Math.max(0, paid - payable) }
}

export function supplierCorpus(projectedTcs: number, events: SupplierTcsEvent[]) {
  const references = new Set<string>()
  const totals = { verified: 0, utilized: 0, recovered: 0 }
  for (const event of events) {
    const amount = moneyInput(event.amount)
    const reference = event.reference.trim().toLowerCase()
    if (!reference || references.has(reference) || !(amount > 0) || !Object.hasOwn(totals, event.kind)) return null
    references.add(reference)
    totals[event.kind] += amount
  }
  if (totals.verified > projectedTcs) return null
  return calculateCorpus({
    pendingSupplierTcs: projectedTcs - totals.verified,
    verifiedSupplierTcs: totals.verified,
    utilizedSupplierTcs: totals.utilized,
    recoveredSupplierTcs: totals.recovered,
    fundedProfitAllocation: 0,
    spent: 0,
  })
}
