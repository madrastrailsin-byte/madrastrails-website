import { calculateCorpus, reconcileBookingCash } from './financialEngine'
import { paise } from './pricingFinance'

export type LedgerMoney = number | string | null
export type PostedFinance = {
  gst_correction_pending?: boolean
  customer_payable: LedgerMoney
  collected: LedgerMoney
  refunded: LedgerMoney
  supplier_payable: LedgerMoney
  supplier_paid: LedgerMoney
  supplier_unallocated: LedgerMoney
  supplier_complete: boolean
  supplier_invoices: { id: string; reference: string; supplier: string; amount: LedgerMoney; paid: LedgerMoney;
    gst: LedgerMoney; itc: LedgerMoney; tcs: LedgerMoney; eligibility: string }[]
  gst_assessed: LedgerMoney
  tcs_assessed: LedgerMoney
  gst_remitted: LedgerMoney
  tcs_remitted: LedgerMoney
  gst_itc_eligible: LedgerMoney
  gst_itc_pending_invoices?: number
  gst_itc_utilized: LedgerMoney
  gst_itc_recovered: LedgerMoney
  supplier_tcs_invoiced: LedgerMoney
  supplier_tcs_verified: LedgerMoney
  supplier_tcs_utilized: LedgerMoney
  supplier_tcs_recovered: LedgerMoney
  direct_expenses_due: LedgerMoney
  direct_expenses_paid: LedgerMoney
}

function amount(value: LedgerMoney | undefined) {
  if (value == null || value === '' || !Number.isFinite(Number(value)) || Number(value) < 0) return null
  const result = paise(Number(value))
  return Number.isSafeInteger(result) ? result : null
}

export function postedFinanceTotals(ledger: PostedFinance, otherReserves: number | null = null) {
  const customerPayable = amount(ledger.customer_payable)
  const collected = amount(ledger.collected)
  const refunds = amount(ledger.refunded)
  const netCollections = collected === null || refunds === null ? null : collected - refunds
  const customerBalance = customerPayable === null || netCollections === null ? null : customerPayable - netCollections
  const invoices = ledger.supplier_invoices.map(invoice => ({ paid: amount(invoice.paid), total: amount(invoice.amount) }))
  const unallocated = amount(ledger.supplier_unallocated)
  const paid = amount(ledger.supplier_paid)
  const allocationKnown = invoices.every(invoice => invoice.paid !== null && invoice.total !== null)
  const supplierOutstanding = ledger.supplier_complete && allocationKnown
    ? invoices.reduce((total, invoice) => total + Math.max(0, invoice.total! - invoice.paid!), 0) : null
  // An unallocated payment may settle an invoice. Reserve only the known gross
  // payment in the provisional bridge until this ambiguity is resolved.
  const supplierCash = supplierOutstanding === null || unallocated === null ||
    (unallocated > 0 && supplierOutstanding > 0)
    ? [{ paid, total: null }]
    : [...invoices, { paid: unallocated, total: unallocated }]
  const gst = { assessed: amount(ledger.gst_assessed), cashRemitted: amount(ledger.gst_remitted), creditUtilized: amount(ledger.gst_itc_utilized) }
  const tcs = { assessed: amount(ledger.tcs_assessed), cashRemitted: amount(ledger.tcs_remitted), creditUtilized: 0 }
  function taxOutstanding(tax: typeof gst) {
    return tax.assessed === null || tax.cashRemitted === null || tax.creditUtilized === null
      ? null : Math.max(0, tax.assessed - tax.cashRemitted - tax.creditUtilized)
  }
  const invoicedTcs = amount(ledger.supplier_tcs_invoiced)
  const verifiedTcs = amount(ledger.supplier_tcs_verified)
  const utilizedTcs = amount(ledger.supplier_tcs_utilized)
  const recoveredTcs = amount(ledger.supplier_tcs_recovered)
  const corpus = invoicedTcs === null || verifiedTcs === null || utilizedTcs === null || recoveredTcs === null ? null
    : calculateCorpus({ pendingSupplierTcs: invoicedTcs - verifiedTcs, verifiedSupplierTcs: verifiedTcs,
      utilizedSupplierTcs: utilizedTcs, recoveredSupplierTcs: recoveredTcs, fundedProfitAllocation: 0, spent: 0 })
  const eligible = amount(ledger.gst_itc_eligible)
  const recoveredItc = amount(ledger.gst_itc_recovered)
  const itcAvailable = eligible === null || gst.creditUtilized === null || recoveredItc === null
    ? null : eligible - gst.creditUtilized - recoveredItc
  const cash = reconcileBookingCash({
    collections: collected, refunds, suppliers: supplierCash,
    directExpenses: [{ total: amount(ledger.direct_expenses_due), paid: amount(ledger.direct_expenses_paid) }],
    gst, tcs, otherReserves, priorDistributions: null, approved: false,
    otherCashRecoveries: recoveredItc,
  })
  return { netCollections, customerBalance, supplierOutstanding, unallocated, gstOutstanding: taxOutstanding(gst),
    tcsOutstanding: taxOutstanding(tcs), itcAvailable, corpus, cash: {
      ...cash, provisionalCash: gst.assessed === null || tcs.assessed === null ? null : cash.provisionalCash,
    } }
}
