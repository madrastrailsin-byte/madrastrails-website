import { customerAmounts, type CustomerTerms } from './pricingFinance'

// All amounts in the engine are integer INR paise. Null denotes missing evidence.
type SupplierLine = {
  base: number
  gst: number
  eligibleGst: number
  tcs: number
  markupPercent: number
  includedInPackagePrice: boolean
}

const money = (value: number) => Number.isSafeInteger(value) && value >= 0
const sum = (amounts: number[]) => amounts.reduce((total, amount) => total + amount, 0)

export function projectBookingPrice(lines: SupplierLine[], directExpenses: number) {
  if (!lines.length || !money(directExpenses) || lines.some(line =>
    ![line.base, line.gst, line.eligibleGst, line.tcs].every(money) ||
    line.eligibleGst > line.gst || !Number.isFinite(line.markupPercent) ||
    line.markupPercent < 0)) return null

  const expenseBasis = sum(lines.map(line => line.includedInPackagePrice ? line.base : 0))
  if (!money(expenseBasis) || (directExpenses > 0 && expenseBasis === 0)) return null

  // Booking-level expenses are recovered in the package selling price, pro rata
  // across its priced components. Flights and absorbed visa lines get no share.
  let runningBasis = 0
  let allocatedExpenses = 0
  const components = lines.map(line => {
    if (line.includedInPackagePrice) runningBasis += line.base
    const nextExpenses = expenseBasis ? Math.round(directExpenses * (runningBasis / expenseBasis)) : 0
    const expenses = nextExpenses - allocatedExpenses
    allocatedExpenses = nextExpenses
    const targetProfit = Math.round(line.base * (line.markupPercent / 100))
    const nonrecoverableGst = line.gst - line.eligibleGst
    const supplierTcsReserve = line.tcs
    return {
      targetProfit, nonrecoverableGst, supplierTcsReserve, expenses,
      sellingPrice: line.base + nonrecoverableGst + supplierTcsReserve + expenses + targetProfit,
    }
  })
  const sellingPrice = sum(components.map(line => line.sellingPrice))
  if (!money(sellingPrice)) return null
  const targetProfit = sum(components.map(line => line.targetProfit))
  const base = sum(lines.map(line => line.base))
  const recoveryCost = sellingPrice - targetProfit
  return {
    components, sellingPrice, targetProfit, recoveryCost,
    blendedMarkup: base > 0 ? targetProfit / base * 100 : null,
    projectedSupplierTcs: sum(components.map(line => line.supplierTcsReserve)),
  }
}

export function assessCustomerTax(preTaxPaise: number, terms: CustomerTerms) {
  if (!money(preTaxPaise)) return null
  const assessment = customerAmounts(preTaxPaise / 100, terms)
  const payable = preTaxPaise + assessment.gst + assessment.tcs
  return assessment.valid && money(payable) ? { ...assessment, payable } : null
}

type Obligation = {
  // Paid is gross cash and includes all tax already paid to this counterparty.
  paid: number | null
  total: number | null
}

type StatutoryTax = {
  assessed: number | null
  cashRemitted: number | null
  creditUtilized: number | null
}

type CashReconciliation = {
  collections: number | null
  refunds: number | null
  otherCashRecoveries?: number | null
  // Each item has its own payment allocation, so an advance cannot offset a
  // different invoice. Null means the register is incomplete.
  suppliers: Obligation[] | null
  directExpenses: Obligation[] | null
  gst: StatutoryTax
  tcs: StatutoryTax
  // Only commitments outside the supplier, direct expense and statutory tax buckets.
  otherReserves: number | null
  priorDistributions: number | null
  approved: boolean
}

export function reconcileBookingCash(input: CashReconciliation) {
  const pending: string[] = []
  function known(label: string, amount: number | null) {
    if (amount !== null && money(amount)) return amount
    pending.push(label)
    return 0
  }
  function obligation(label: string, value: Obligation) {
    const paid = known(label + ' paid', value.paid)
    const total = known(label + ' total', value.total)
    return Math.max(paid, total)
  }
  function obligations(label: string, entries: Obligation[] | null) {
    if (entries === null) return known(label, null)
    return sum(entries.map((entry, index) => obligation(label + ' ' + (index + 1), entry)))
  }
  function tax(label: string, value: StatutoryTax) {
    const remitted = known(label + ' remitted', value.cashRemitted)
    const utilized = known(label + ' credit utilized', value.creditUtilized)
    const assessed = known(label + ' assessed', value.assessed)
    if (value.assessed !== null && utilized > assessed) pending.push(label + ' credit allocation')
    return Math.max(remitted, assessed - utilized)
  }

  const collections = known('Customer collections', input.collections)
  const refunds = known('Customer refunds', input.refunds)
  const recoveries = input.otherCashRecoveries === undefined ? 0 : known('Other cash recoveries', input.otherCashRecoveries)
  const deductions = [
    refunds, obligations('Supplier obligations', input.suppliers),
    obligations('Direct expenses', input.directExpenses), tax('GST', input.gst), tax('TCS', input.tcs),
    known('Other reserves', input.otherReserves),
  ]
  const totalDeductions = sum(deductions)
  const provisionalCash = Number.isSafeInteger(totalDeductions) && Number.isSafeInteger(collections + recoveries)
    ? collections + recoveries - totalDeductions : null
  const reconciledCash = pending.length ? null : provisionalCash
  const prior = known('Prior distributions', input.priorDistributions)
  return {
    provisionalCash: input.collections !== null && money(input.collections) ? provisionalCash : null,
    reconciledCash,
    distributableCash: input.approved && !pending.length && reconciledCash !== null
      ? Math.max(0, reconciledCash - prior) : null,
    pending,
  }
}

type Corpus = {
  pendingSupplierTcs: number
  verifiedSupplierTcs: number
  utilizedSupplierTcs: number
  recoveredSupplierTcs: number
  fundedProfitAllocation: number
  spent: number
}

export function calculateCorpus(input: Corpus) {
  if (!Object.values(input).every(money) ||
    input.utilizedSupplierTcs + input.recoveredSupplierTcs > input.verifiedSupplierTcs ||
    !money(input.recoveredSupplierTcs + input.fundedProfitAllocation)) return null
  return {
    pendingSupplierTcs: input.pendingSupplierTcs,
    verifiedTaxAsset: input.verifiedSupplierTcs - input.utilizedSupplierTcs - input.recoveredSupplierTcs,
    utilizedSupplierTcs: input.utilizedSupplierTcs,
    recoveredSupplierTcs: input.recoveredSupplierTcs,
    cashBalance: input.recoveredSupplierTcs + input.fundedProfitAllocation - input.spent,
  }
}
