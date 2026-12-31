import { existingBookingSale } from '@/lib/team/bookingPricingMode'
import { costingServiceNames, pricingComponent, type CostingService, type PricingComponent } from '@/lib/team/costingServices'
import { supplierCorpus, type SupplierTcsEvent } from '@/lib/team/supplierObligations'
import { assessCustomerTax, projectBookingPrice } from '@/lib/team/financialEngine'
import type { TripType } from '@/lib/team/tripType'
import { pricingFingerprint, type PackagePriceLine } from '@/lib/team/itineraryPricing'
import {
  cashReview, customerAmounts, customerDefaults, effectiveCustomerTerms, effectiveSupplierTerms, moneyInput, paise, paymentTotals,
  profitAmounts, settlementAmounts, supplierAmounts, usesPreTaxSplits,
  type CustomerTerms, type Recovery, type SupplierTerms, type TaxSettlement,
} from '@/lib/team/pricingFinance'
import { calculatePricingCollection, type PricingPayment } from './splitTaxes'

type PricingBasis = 'group' | 'adult' | 'childWithBed' | 'childWithoutBed' | 'child' | 'person'
type ActiveBasis = 'group' | 'adult' | 'childWithBed' | 'childWithoutBed'
type PriceVariant = 'base' | 'withFlights' | 'withTaxes' | 'allIncluded'
type CostAllocation = { base: number; flights: number; gst: number; tcs: number; flightGst: number; flightTcs: number }
type CustomerType = 'adult' | 'childWithBed' | 'childWithoutBed'

export type Cost = {
  id: string
  category: CostingService
  supplierName?: string
  description: string
  currency: string
  amount: number | ''
  pricingBasis?: PricingBasis
  quantityOverride?: number | ''
  selectedChildIndices?: number[]
  rateOverride?: string
  rateLocked?: boolean
  supplierTerms?: SupplierTerms
}

type Travellers = { adults: number; children: number; childAges?: Array<number | ''> }
type Hotel = { id: string; city: string; name: string; stars: string; nights: number }

export type BookingTaxGroup = 'package' | 'separate'
export type BookingPricing = {
  qualifyingTourPackage?: boolean
  services: Record<string, BookingTaxGroup>
  separateTerms: Record<string, CustomerTerms>
  reviewReference?: string
  reviewedKey?: string
}

export type PricingSettings = {
  salePrice?: { mode: 'markup' | 'gross' | 'net'; amount: string }
  bookingPricing?: BookingPricing
  financialCalculationVersion?: 1
  supplierObligationsVersion?: 1
  supplierTcsEvents?: SupplierTcsEvent[]
  showCustomerTaxes?: boolean
  markupPct: string
  customerTerms?: CustomerTerms
  customerPayments?: PricingPayment[]
  includedCosts?: Record<string, boolean>
  pricingValidationVersion?: 1
  collectionPricingVersion?: 1
  taxSettlement?: TaxSettlement
  reconciliationKey?: string
  illustrativePricing?: boolean
  relatedCash?: string
  directExpenses?: string
  tcsRecoveries?: Recovery[]
  absorbVisa?: boolean
  agreedPackagePrice?: number
  visaMarkupApplies?: boolean
  insuranceMarkupApplies?: boolean
  flightMarkupApplies?: boolean
  serviceMarkup?: Partial<Record<CostingService, boolean>>
  discountInr?: number
  gstPct: string // Land-package GST rate; preserves the existing saved value.
  tcsPct: string
  // Legacy flags retained only to read older browser data; v5 ignores their tax rates.
  gstApplies?: boolean
  tcsApplies?: boolean
  taxSettingsVersion?: number
  visaTaxesIncluded?: boolean
  insuranceTaxesIncluded?: boolean
  additionalTaxesIncluded?: boolean
  gstVisaApplies: boolean
  gstVisaPct: string
  gstInsuranceApplies: boolean
  gstInsurancePct: string
  tcsVisaIncluded: boolean
  tcsInsuranceIncluded: boolean
  tcsFlightsIncluded: boolean
  gstFlightsApplies: boolean
  tcsFlightsApplies: boolean
  childWithBedCount?: string
  adultCustomerPrice?: string
  childWithBedCustomerPrice?: string
  childWithoutBedCustomerPrice?: string
  // v4 customer allocations are pre-tax and exclude flights; old final-price fields remain untouched.
  adultBasePrice?: string
  childWithBedBasePrice?: string
  childWithoutBedBasePrice?: string
}

export function newBookingPricing(): Partial<PricingSettings> {
  return {
    salePrice: { mode: 'markup', amount: '' },
    bookingPricing: { services: {}, separateTerms: {} },
    financialCalculationVersion: 1,
    supplierObligationsVersion: 1,
  }
}

export type PackageOption = {
  id: string
  name: string
  hotels: Hotel[]
  costs: Cost[]
  pricing?: Partial<PricingSettings>
}

export type PricingQuote = {
  id: string
  queryId: string
  queryStatus?: string
  tripType?: TripType | null
  vendorName: string
  title: string
  options?: PackageOption[]
  travellers?: Travellers
  updatedAt?: string
}

export type FxState = {
  rates: Record<string, number> | null
  updatedAt: number | null
  status: 'loading' | 'ready' | 'error'
}

export const FX_ENDPOINT = 'https://open.er-api.com/v6/latest/USD'
const DEFAULT_PRICING: PricingSettings = {
  markupPct: '0',
  gstPct: '5',
  tcsPct: '2',
  taxSettingsVersion: 5,
  visaTaxesIncluded: false,
  insuranceTaxesIncluded: false,
  gstVisaApplies: false,
  gstVisaPct: '',
  gstInsuranceApplies: false,
  gstInsurancePct: '',
  tcsVisaIncluded: false,
  tcsInsuranceIncluded: false,
  tcsFlightsIncluded: false,
  gstFlightsApplies: false,
  tcsFlightsApplies: false,
}

export const preciseMoney = new Intl.NumberFormat('en-IN', {
  style: 'currency', currency: 'INR', minimumFractionDigits: 0, maximumFractionDigits: 0})
export const COMPONENTS: { key: PricingComponent; label: string }[] = [
  { key: 'land', label: 'Land package' },
  { key: 'visa', label: 'Visa' },
  { key: 'insurance', label: 'Travel insurance' },
  { key: 'flight', label: 'Flights' },
  { key: 'additional', label: 'Additional services' },
]
export const CUSTOMER_TYPES: { key: CustomerType; label: string }[] = [
  { key: 'adult', label: 'Adult' },
  { key: 'childWithBed', label: 'Child with bed' },
  { key: 'childWithoutBed', label: 'Child without bed' },
]

function getQuantity(cost: Cost, travellers?: Travellers): number | null {
  const basis = cost.pricingBasis ?? 'group'
  if (basis === 'group') return 1
  if (basis === 'child' || basis === 'person') return null // Legacy: reclassify in editor.
  if (cost.quantityOverride !== undefined) {
    const value = cost.quantityOverride
    return value !== '' && Number.isInteger(value) && value > 0 ? value : null
  }
  if (basis === 'adult') {
    const adults = travellers?.adults
    return adults !== undefined && Number.isInteger(adults) && adults > 0 ? adults : null
  }
  const indices = cost.selectedChildIndices
  return indices?.length && new Set(indices).size === indices.length ? indices.length : null
}

function getRate(cost: Cost, rates: Record<string, number> | null): number | null {
  if (!/^[A-Z]{3}$/.test(cost.currency)) return null
  if (cost.currency === 'INR') return 1
  if (cost.rateOverride !== undefined) {
    const value = Number(cost.rateOverride)
    return cost.rateOverride.trim() && Number.isFinite(value) && value > 0 ? value : null
  }
  if (!rates || !Number.isFinite(rates.INR) || rates.INR <= 0) return null
  const foreignRate = rates[cost.currency]
  return Number.isFinite(foreignRate) && foreignRate > 0 ? rates.INR / foreignRate : null
}

export function costInr(cost: Cost, travellers: Travellers | undefined, rates: Record<string, number> | null): number | null {
  const quantity = getQuantity(cost, travellers)
  if (quantity === null || cost.amount === '' || !Number.isFinite(cost.amount) || cost.amount < 0) return null
  if (cost.amount === 0) return 0
  const rate = getRate(cost, rates)
  if (rate === null) return null
  const value = cost.amount * quantity * rate
  return Number.isFinite(value) ? value : null
}

export function parsePercent(value: string): number | null {
  if (!/^\d+(?:\.\d+)?$/.test(value)) return null
  const n = Number(value)
  return Number.isFinite(n) && n >= 0 && n <= 1000 ? n : null
}

function inferredChildrenWithBed(option: PackageOption, travellers?: Travellers): number {
  const children = Math.max(0, Math.floor(travellers?.children ?? 0))
  const withBed = (option.costs || [])
    .filter(c => c.pricingBasis === 'childWithBed')
    .map(c => getQuantity(c, travellers) ?? 0)
  if (withBed.length) return Math.min(children, Math.max(...withBed))
  const withoutBed = (option.costs || [])
    .filter(c => c.pricingBasis === 'childWithoutBed')
    .map(c => getQuantity(c, travellers) ?? 0)
  if (withoutBed.length) return Math.max(0, children - Math.max(...withoutBed))
  return children
}

export function calculate(option: PackageOption, travellers: Travellers | undefined, rates: Record<string, number> | null, tripType?: TripType | null, enquiryId?: string) {
  const byCategory: Record<PricingComponent, number> = { land: 0, visa: 0, insurance: 0, flight: 0, additional: 0 }
  const byBasis: Record<ActiveBasis, CostAllocation> = {
    group: { base: 0, flights: 0, gst: 0, tcs: 0, flightGst: 0, flightTcs: 0 },
    adult: { base: 0, flights: 0, gst: 0, tcs: 0, flightGst: 0, flightTcs: 0 },
    childWithBed: { base: 0, flights: 0, gst: 0, tcs: 0, flightGst: 0, flightTcs: 0 },
    childWithoutBed: { base: 0, flights: 0, gst: 0, tcs: 0, flightGst: 0, flightTcs: 0 },
  }
  const settings = { ...DEFAULT_PRICING, ...option.pricing }
  const existingSale = existingBookingSale(enquiryId)
  const routineEstimate = !!enquiryId && !existingSale
  const estimateOverseasPackage = !!enquiryId && !existingSale && tripType === 'international'
  if (enquiryId) {
    settings.salePrice = existingSale
      ? settings.salePrice && settings.salePrice.mode !== 'markup' ? settings.salePrice : { mode: 'gross', amount: existingSale.agreedGross ?? '' }
      : { mode: 'markup', amount: '' }
    settings.financialCalculationVersion = 1
    settings.supplierObligationsVersion = 1
  }
  let booking: BookingPricing | undefined = settings.bookingPricing ?? (tripType || enquiryId ? { services: {}, separateTerms: {} } : undefined)
  if (booking && settings.salePrice) {
    booking = {
      ...booking,
      qualifyingTourPackage: booking.qualifyingTourPackage ?? (tripType === 'domestic' || estimateOverseasPackage ? true : undefined),
      services: {
        ...Object.fromEntries((option.costs ?? [])
          .filter(cost => pricingComponent(cost.category) === 'land' || existingSale?.bundledCosts?.includes(cost.id))
          .map(cost => [cost.id, 'package' as const])),
        ...booking.services,
      },
    }
  }
  settings.bookingPricing = booking
  const centralized = !!booking && settings.financialCalculationVersion === 1
  const supplierObligations = centralized && settings.supplierObligationsVersion === 1
  const terms = settings.customerTerms ?? customerDefaults
  const fixedSale = centralized && settings.salePrice && settings.salePrice.mode !== 'markup' ? settings.salePrice : undefined
  const markupPct = parsePercent(settings.markupPct)
  const validPercentages = !!fixedSale || markupPct !== null
  const markupApplies: Record<PricingComponent, boolean> = {
    land: true,
    visa: settings.visaMarkupApplies === true,
    insurance: settings.insuranceMarkupApplies === true,
    flight: settings.flightMarkupApplies === true,
    additional: true,
  }
  const appliesMarkup = (cost: Cost) => cost.category === 'land' || (settings.serviceMarkup?.[cost.category] ?? (routineEstimate ? (cost.category === 'visa' || cost.category === 'insurance') : markupApplies[pricingComponent(cost.category)]))
  const supplier = new Map<string, ReturnType<typeof supplierAmounts> & { net: number }>()
  let eligibleBuying = 0
  let incompleteRows = 0
  let flightGst = 0
  let flightTcs = 0

  const selected = (option.costs ?? []).filter(cost => settings.includedCosts?.[cost.id] !== false)
  const rows: Array<{
    id: string; category: PricingComponent; basis: ActiveBasis; description: string; withMarkup: number; supplierTax: number
  }> = []
  for (const cost of option.costs || []) {
    const value = costInr(cost, travellers, rates)
    const basis = cost.pricingBasis ?? 'group'
    if (value === null || !Object.prototype.hasOwnProperty.call(byCategory, pricingComponent(cost.category)) ||
      !Object.prototype.hasOwnProperty.call(byBasis, basis)) {
      if (settings.includedCosts?.[cost.id] !== false) incompleteRows += 1
      continue
    }
    const amounts = supplierAmounts(value, cost.supplierTerms, tripType, supplierObligations)
    supplier.set(cost.id, { ...amounts, net: amounts.basePaise })
  }
  const supplierTotals = {
    net: 0, payable: 0, tcs: 0, gst: 0, recoverableGst: 0, nonRecoverableGst: 0, valid: true,
  }
  for (const cost of selected) {
    const charge = supplier.get(cost.id)
    if (!charge) continue
    const net = charge.net / 100
    const category = pricingComponent(cost.category)
    const applies = appliesMarkup(cost)
    if (applies) eligibleBuying += net
    byCategory[category] += net
    supplierTotals.net += charge.net
    supplierTotals.payable += charge.payable
    supplierTotals.gst += charge.gst
    supplierTotals.tcs += charge.tcs
    supplierTotals.recoverableGst += charge.recoverableGst
    supplierTotals.nonRecoverableGst += charge.nonRecoverableGst
    supplierTotals.valid &&= charge.valid
    rows.push({
      id: cost.id, category, basis: (cost.pricingBasis ?? 'group') as ActiveBasis,
      description: cost.description || (category !== cost.category ? costingServiceNames[cost.category] : ''),
      withMarkup: net * (1 + (applies ? (markupPct ?? 0) / 100 : 0)),
      supplierTax: booking ? 0 : (charge.gst + charge.tcs) / 100,
    })
  }
  const packageRows = rows.filter(row => row.category !== 'flight')
  // Legacy amounts were entered before supplier tax. The known historical
  // package costs keep that provisional basis while supplier evidence is pending.
  const supplierBasisKnown = routineEstimate || !supplierObligations || selected.every(cost =>
    cost.supplierTerms?.priceBasis === 'exclusive' || cost.supplierTerms?.priceBasis === 'inclusive' ||
    ((!cost.supplierTerms?.priceBasis || cost.supplierTerms.priceBasis === 'unknown') &&
      existingSale?.bundledCosts?.includes(cost.id)) ||
    (!cost.supplierTerms?.priceBasis && !!enquiryId && !option.pricing?.supplierObligationsVersion))
  const projection = centralized && supplierBasisKnown ? projectBookingPrice(rows.map(row => {
    const charge = supplier.get(row.id)!
    return {
      base: charge.net, gst: charge.gst, eligibleGst: charge.recoverableGst, tcs: charge.tcs,
      markupPercent: appliesMarkup(selected.find(cost => cost.id === row.id)!) ? markupPct ?? 0 : 0,
      includedInPackagePrice: row.category !== 'flight' && !(settings.absorbVisa && row.category === 'visa'),
    }
  }), moneyInput(settings.directExpenses ?? '')) : null
  projection?.components.forEach((component, index) => {
    rows[index].withMarkup = component.sellingPrice / 100
  })
  const calculatedPackage = packageRows.reduce((sum, row) =>
    sum + (settings.absorbVisa && row.category === 'visa' ? 0 : row.withMarkup), 0)
  const proposedPackage = projection ? packageRows.reduce((total, row) => total + row.withMarkup, 0) : calculatedPackage
  const agreedPackage = settings.salePrice ? (fixedSale ? calculatedPackage : proposedPackage)
    : settings.agreedPackagePrice ?? proposedPackage
  const packageAllocationValid = !centralized || calculatedPackage > 0 || agreedPackage === 0
  const packageScale = calculatedPackage > 0 ? agreedPackage / calculatedPackage : 1
  const originalSellingPrice = agreedPackage + packageRows.reduce((sum, row) => sum + row.supplierTax, 0)
  const rawFlightSales = rows.reduce((sum, row) => row.category === 'flight'
    ? sum + row.withMarkup + row.supplierTax : sum, 0)
  const quotedFlights = booking ? paise(rawFlightSales) / 100 : rawFlightSales
  const savedDiscount = fixedSale ? 0 : settings.discountInr ?? 0
  const discountPaise = Math.round(savedDiscount * 100)
  const discountValid = typeof savedDiscount === 'number' && savedDiscount >= 0
    && Number.isSafeInteger(discountPaise) && discountPaise / 100 === savedDiscount
    && (savedDiscount === 0 || (incompleteRows === 0 && validPercentages
      && discountPaise <= Math.floor(originalSellingPrice * 100 + 1e-7)))
  // Reduce each eligible row by the same proportion before its existing taxes.
  const discount = discountValid ? savedDiscount : 0
  const reduction = discount > 0 ? discount / originalSellingPrice : 0
  const quotedPackage = booking ? paise(originalSellingPrice - discount) / 100 : originalSellingPrice - discount
  const baseRows = rows.map(row => {
    const isFlight = row.category === 'flight'
    const absorbedVisa = row.category === 'visa' && settings.absorbVisa
    const beforeDiscount = (absorbedVisa ? 0 : row.withMarkup * (isFlight ? 1 : packageScale)) + row.supplierTax
    return { ...row, beforeDiscount, selling: isFlight ? beforeDiscount : beforeDiscount * (1 - reduction) }
  })
  function groupKey(id: string) {
    const cost = selected.find(item => item.id === id)
    if (routineEstimate && !booking?.services[id] && cost?.category !== 'flight') return 'package'
    return booking?.services[id] === 'package' ? 'package' : `service:${id}`
  }
  function assessRows(rowPrices: typeof baseRows) {
    const groups = new Map<string, { sales: number; allocated: number; terms?: CustomerTerms }>()
    const runningSales = { package: 0, flight: 0 }
    const salesByRow = new Map<string, number>()
    if (booking) {
      for (const row of rowPrices) {
        const key = groupKey(row.id)
        const group = groups.get(key) ?? {
          sales: 0, allocated: 0,
          terms: routineEstimate && key !== 'package' && !booking.separateTerms[row.id] && row.category === 'flight'
            ? { gst: { applies: false, rate: '', exempt: '', basis: 'Flight excluded from package tax estimate' }, tcs: { applies: false, rate: '', exempt: '', basis: 'Flight excluded from package tax estimate' }, tcsOnGst: false, gstExcludedFromTcs: '' }
            : key === 'package'
            ? effectiveCustomerTerms(settings.customerTerms, tripType, booking.qualifyingTourPackage, estimateOverseasPackage)
            : booking.services[row.id] === 'separate' ? effectiveCustomerTerms(booking.separateTerms[row.id], tripType) : undefined,
        }
        // Cumulative rounding keeps the component sales and the quote in balance.
        const portion = row.category === 'flight' ? 'flight' : 'package'
        const previous = paise(runningSales[portion])
        runningSales[portion] += row.selling
        const amount = paise(runningSales[portion]) - previous
        salesByRow.set(row.id, amount)
        group.sales += amount
        groups.set(key, group)
      }
    }
    const assessments = new Map(Array.from(groups, ([key, group]) => [
      key, group.terms ? (centralized
        ? assessCustomerTax(group.sales, group.terms) : customerAmounts(group.sales / 100, group.terms)) : null,
    ]))
    return { groups, salesByRow, assessments }
  }

  const quotedNet = paise(quotedPackage) + paise(quotedFlights)
  const unroundedPackage = baseRows.reduce((sum, row) => sum + (row.category === 'flight' ? 0 : row.selling), 0)
  const unroundedNet = unroundedPackage + rawFlightSales
  function fixedRows(net: number) {
    const scale = unroundedNet > 0 ? net / 100 / unroundedNet : 0
    const packagePaise = paise(unroundedPackage * scale)
    const flightPaise = net - packagePaise
    const pricedRows = baseRows.map(row => {
      const flight = row.category === 'flight'
      const basis = flight ? rawFlightSales : unroundedPackage
      const selling = basis > 0 ? row.selling / basis * (flight ? flightPaise : packagePaise) / 100 : 0
      return { ...row, beforeDiscount: selling, selling }
    })
    return { pricedRows, packagePaise, flightPaise }
  }

  let fixedNet: number | null = null
  if (fixedSale && supplierObligations && projection && supplierTotals.valid && fixedSale.amount && unroundedNet > 0) {
    const amount = moneyInput(fixedSale.amount)
    if (Number.isSafeInteger(amount) && amount > 0) {
      if (fixedSale.mode === 'net') {
        fixedNet = amount
      } else {
        function grossAt(net: number) {
          const { groups, assessments } = assessRows(fixedRows(net).pricedRows)
          let gross = net
          for (const [key, group] of groups) {
            const tax = assessments.get(key)
            if (!group.terms || !tax?.valid || ![group.terms.gst, group.terms.tcs].every(item => /\p{L}/u.test(item.basis))) return null
            gross += tax.gst + tax.tcs
          }
          return gross
        }
        // Some amounts fall between paise after rounding. Require an exact match.
        // Assessments may include fixed exclusions, which are valid only above a threshold.
        let low = 0
        let high = amount
        while (low < high) {
          const mid = low + Math.floor((high - low) / 2)
          const gross = grossAt(mid)
          if (gross === null || gross < amount) low = mid + 1
          else high = mid
        }
        if (grossAt(low) === amount) fixedNet = low
      }
    }
  }
  const adjusted = fixedNet === null ? null : fixedRows(fixedNet)
  const rowPrices = adjusted?.pricedRows ?? baseRows
  const sellingSubtotal = adjusted ? adjusted.packagePaise / 100 : quotedPackage
  const flightsSellingPrice = adjusted ? adjusted.flightPaise / 100 : quotedFlights
  const preTaxSales = booking ? (fixedNet ?? quotedNet) / 100 : sellingSubtotal + flightsSellingPrice
  const { groups, salesByRow, assessments } = assessRows(rowPrices)
  const assessmentComplete = groups.size > 0 && [...groups].every(([key, group]) =>
    assessments.get(key)?.valid && group.terms &&
    [group.terms.gst, group.terms.tcs].every(tax => /\p{L}/u.test(tax.basis)))
  const assessmentKey = booking ? pricingFingerprint({
    ...(tripType ? { tripType, qualifyingTourPackage: booking.qualifyingTourPackage } : {}),
    costs: selected.map(cost => [cost.id, cost.category, supplier.get(cost.id)?.net,
      (tripType || cost.supplierTerms) && { ...effectiveSupplierTerms(cost.supplierTerms, tripType), payments: undefined },
      ...(cost.supplierName?.trim() ? [cost.supplierName.trim()] : [])]),
    ...(fixedSale ? { salePrice: fixedSale } : {}),
    reviewReference: booking.reviewReference,
    groups: [...groups].map(([key, { sales, terms }]) => [key, sales, terms]),
  }, null) : undefined
  const supplierReviewPending = supplierObligations && (!tripType || selected.some(cost => {
    const amounts = supplier.get(cost.id)
    return !amounts || amounts.pending ||
      (cost.currency !== 'INR' && (!cost.rateLocked || !cost.rateOverride?.trim()))
  }))
  const corpus = supplierObligations ? supplierCorpus(supplierTotals.tcs, settings.supplierTcsEvents ?? []) : null
  const taxReviewed = !booking || ((!fixedSale || fixedNet !== null) && !supplierReviewPending && assessmentComplete && Boolean(booking.reviewReference?.trim()) && booking.reviewedKey === assessmentKey)
  const customerTax = customerAmounts(preTaxSales, terms)
  const customerTaxValid = booking
    ? [...assessments.values()].every(tax => tax?.valid !== false)
    : customerTax.valid
  const payments = settings.customerPayments ?? []
  const payment = paymentTotals(payments)
  const collection = booking ? null : usesPreTaxSplits(payments) ? calculatePricingCollection(payments, preTaxSales, terms) : null
  const collectionBase = paise(preTaxSales)
  const paymentMatches = !!collection?.valid && payment.valid && collection.base === collectionBase
  const cash = cashReview(collection?.cash ?? payment.cash, settings.relatedCash ?? '')
  // Allocate option-level customer taxes across the existing traveller and flight breakdown.
  let allocatedSales = 0
  let allocatedGst = 0
  let allocatedTcs = 0
  let assessedGst = 0
  let assessedTcs = 0

  const packageByBasis: Record<ActiveBasis, number> = { group: 0, adult: 0, childWithBed: 0, childWithoutBed: 0 }
  const landByBasis: Record<ActiveBasis, number> = { group: 0, adult: 0, childWithBed: 0, childWithoutBed: 0 }
  const originalComponents = { land: 0, visa: 0, insurance: 0 }
  const additionalServices: PackagePriceLine[] = []
  for (const row of rowPrices) {
    const { basis, description, beforeDiscount } = row
    const absorbedVisa = row.category === 'visa' && settings.absorbVisa
    const category = absorbedVisa ? 'land' : row.category
    const isFlight = category === 'flight'
    if (category === 'land') landByBasis[basis] += beforeDiscount
    if (category === 'land' || category === 'additional') packageByBasis[basis] += beforeDiscount
    if (category === 'additional') {
      if (beforeDiscount > 0) additionalServices.push({ label: description?.trim() || 'Additional service', amount: beforeDiscount })
    } else if (category !== 'flight') {
      originalComponents[category] += beforeDiscount
    }
    const rowBase = isFlight ? 0 : beforeDiscount * (1 - reduction)
    const rowFlights = isFlight ? beforeDiscount : 0
    allocatedSales += rowBase + rowFlights
    const share = preTaxSales > 0 ? Math.min(1, allocatedSales / preTaxSales) : 0
    let rowGst: number
    let rowTcs: number
    if (booking) {
      const key = groupKey(row.id)
      const group = groups.get(key)!
      const tax = assessments.get(key)
      const previousShare = group.sales > 0 ? group.allocated / group.sales : 0
      group.allocated += salesByRow.get(row.id)!
      const nextShare = group.sales > 0 ? group.allocated / group.sales : 0
      const gstPaise = Math.round((tax?.gst ?? 0) * nextShare) - Math.round((tax?.gst ?? 0) * previousShare)
      const tcsPaise = Math.round((tax?.tcs ?? 0) * nextShare) - Math.round((tax?.tcs ?? 0) * previousShare)
      assessedGst += gstPaise
      assessedTcs += tcsPaise
      rowGst = gstPaise / 100
      rowTcs = tcsPaise / 100
    } else {
      const planned = settings.illustrativePricing && collection?.valid ? collection : customerTax
      const nextGst = Math.round(planned.gst * share)
      const nextTcs = Math.round(planned.tcs * share)
      rowGst = (nextGst - allocatedGst) / 100
      rowTcs = (nextTcs - allocatedTcs) / 100
      allocatedGst = nextGst
      allocatedTcs = nextTcs
    }
    const allocation = byBasis[basis]
    allocation.base += rowBase
    allocation.flights += rowFlights
    if (isFlight) {
      allocation.flightGst += rowGst
      allocation.flightTcs += rowTcs
      flightGst += rowGst
      flightTcs += rowTcs
    } else {
      allocation.gst += rowGst
      allocation.tcs += rowTcs
    }
  }

  const gst = (booking ? assessedGst : allocatedGst) / 100
  const tcs = (booking ? assessedTcs : allocatedTcs) / 100

  const packageLines: PackagePriceLine[] = [
    { label: 'Land package', amount: originalComponents.land },
    ...additionalServices,
    { label: 'Visa', amount: originalComponents.visa },
    { label: 'Travel insurance', amount: originalComponents.insurance },
  ].filter(line => line.amount > 0)
  // Round displayed line totals cumulatively so they add to the displayed package price.
  let subtotal = 0
  for (const line of packageLines) {
    const previousPaise = Math.round(subtotal * 100)
    subtotal += line.amount
    line.amount = (Math.round(subtotal * 100) - previousPaise) / 100
  }
  const supplierTotal = supplierTotals.net / 100
  const cashProfit = profitAmounts({
    preTaxSales, preTaxBuying: supplierTotal, eligibleBuying,
    supplierTcs: supplierTotals.tcs, supplierGst: supplierTotals.gst,
    expenses: settings.directExpenses ?? '', recoveries: tripType === 'domestic' ? [] : settings.tcsRecoveries ?? [],
  })
  // Legacy sales included supplier taxes. Revised sales start at the tax-exclusive selling price.
  // Projected cash assumes full settlement in cash before any GST or income-tax credits are realized.
  const taxExclusiveSales = paise(preTaxSales) - (booking ? 0 : supplierTotals.gst + supplierTotals.tcs)
  const operating = taxExclusiveSales - supplierTotals.net - (booking
    ? supplierTotals.nonRecoverableGst + cashProfit.directExpenses : 0)
  const profit = {
    ...cashProfit, operating,
    markup: eligibleBuying > 0 ? (booking ? operating : cashProfit.projectedCash) / paise(eligibleBuying) * 100 : null,
    margin: taxExclusiveSales > 0 ? operating / taxExclusiveSales * 100 : null,
  }
  const beforeExpensesProfit = (taxExclusiveSales - supplierTotals.payable + supplierTotals.recoverableGst) / 100
  const effectiveSaleMarkup = supplierTotals.net > 0 ? beforeExpensesProfit * 10000 / supplierTotals.net : null
  const actualProfit = profit.operating / 100
  const actualMarkup = profit.markup
  const totalWithFlights = preTaxSales
  const markupAmount = projection?.targetProfit ?? rows.reduce((sum, row) => sum + paise(row.withMarkup) - supplier.get(row.id)!.net, 0)
  const projectedShareableProfit = projection && packageAllocationValid
    ? paise(preTaxSales) - projection.recoveryCost : null
  const distributableCashProjection = booking && supplierTotals.valid && profit.valid
    ? Math.max(0, profit.projectedCash) : null
  const total = (paise(totalWithFlights) + paise(gst) + paise(tcs)) / 100
  const adults = Math.max(0, Math.floor(travellers?.adults ?? 0))
  const children = Math.max(0, Math.floor(travellers?.children ?? 0))
  const count = adults + children
  const inferred = inferredChildrenWithBed({ ...option, costs: selected }, travellers)
  const withBedCount = inferred
  const childSplitValid = Number.isInteger(withBedCount) && withBedCount >= 0 && withBedCount <= children
  const withoutBedCount = childSplitValid ? children - withBedCount : 0
  const counts: Record<CustomerType, number> = {
    adult: adults,
    childWithBed: childSplitValid ? withBedCount : 0,
    childWithoutBed: withoutBedCount,
  }
  const categoryCountsValid = childSplitValid && count > 0 &&
    (Object.values(byBasis.adult).every(v => v === 0) || adults > 0) &&
    (Object.values(byBasis.childWithBed).every(v => v === 0) || counts.childWithBed > 0) &&
    (Object.values(byBasis.childWithoutBed).every(v => v === 0) || counts.childWithoutBed > 0)

  // Supplier rows marked 'Entire Group' are shared equally across all travellers.
  // Individual rows are assigned to their explicit adult/child supplier-pricing basis.
  function perPerson(type: CustomerType, field: keyof CostAllocation): number {
    const categoryCount = counts[type]
    if (!categoryCount || !count) return 0
    return byBasis[type][field] / categoryCount + byBasis.group[field] / count
  }

  const packagePerPerson = (type: CustomerType) => counts[type] && count
    ? packageByBasis[type] / counts[type] + packageByBasis.group / count : 0

  const suggestedBase: Record<CustomerType, number> = {
    adult: perPerson('adult', 'base'),
    childWithBed: perPerson('childWithBed', 'base'),
    childWithoutBed: perPerson('childWithoutBed', 'base'),
  }
  const perPersonFlights: Record<CustomerType, number> = {
    adult: perPerson('adult', 'flights'),
    childWithBed: perPerson('childWithBed', 'flights'),
    childWithoutBed: perPerson('childWithoutBed', 'flights'),
  }
  const perPersonTaxes: Record<CustomerType, number> = {
    adult: perPerson('adult', 'gst') + perPerson('adult', 'tcs'),
    childWithBed: perPerson('childWithBed', 'gst') + perPerson('childWithBed', 'tcs'),
    childWithoutBed: perPerson('childWithoutBed', 'gst') + perPerson('childWithoutBed', 'tcs'),
  }
  // Read-only customer split always derives from the supplier cost pricing basis.
  const basePrices = suggestedBase
  const perPersonPrices: Record<CustomerType, Record<PriceVariant, number>> = {
    adult: { base: 0, withFlights: 0, withTaxes: 0, allIncluded: 0 },
    childWithBed: { base: 0, withFlights: 0, withTaxes: 0, allIncluded: 0 },
    childWithoutBed: { base: 0, withFlights: 0, withTaxes: 0, allIncluded: 0 },
  }
  const allocatedTotals: Record<PriceVariant, number> = { base: 0, withFlights: 0, withTaxes: 0, allIncluded: 0 }
  for (const type of CUSTOMER_TYPES) {
    const key = type.key
    const base = basePrices[key]
    const flight = perPersonFlights[key]
    const taxes = perPersonTaxes[key]
    perPersonPrices[key] = {
      base,
      withFlights: base + flight,
      withTaxes: base + taxes,
      allIncluded: base + flight + taxes
        + perPerson(key, 'flightGst')
        + perPerson(key, 'flightTcs'),
    }
    for (const variant of ['base', 'withFlights', 'withTaxes', 'allIncluded'] as PriceVariant[]) {
      allocatedTotals[variant] += perPersonPrices[key][variant] * counts[key]
    }
  }
  const expectedTotals: Record<PriceVariant, number> = {
    base: sellingSubtotal,
    withFlights: totalWithFlights,
    withTaxes: booking
      ? (paise(sellingSubtotal) + paise(gst - flightGst) + paise(tcs - flightTcs)) / 100
      : sellingSubtotal + gst + tcs - flightGst - flightTcs,
    allIncluded: total,
  }
  const difference = allocatedTotals.base - expectedTotals.base
  const reconciled = (Object.keys(expectedTotals) as PriceVariant[])
    .every(variant => Math.abs(allocatedTotals[variant] - expectedTotals[variant]) <= 0.02)
  const ready = (!fixedSale || fixedNet !== null) && selected.length > 0 && incompleteRows === 0 && validPercentages && discountValid &&
    Number.isSafeInteger(paise(preTaxSales)) && preTaxSales >= 0
  const financialIssues = [
    ...(routineEstimate && selected.some(cost =>
      !cost.supplierTerms?.gst.rate ||
      (tripType === 'international' && !cost.supplierTerms?.tcs.rate))
      ? ['Confirm supplier GST and TCS applicability and rates for every service.'] : []),

    ...(routineEstimate && selected.some(cost =>
      !cost.supplierTerms?.priceBasis ||
      cost.supplierTerms.priceBasis === 'unknown')
      ? ['Confirm whether each supplier price includes or excludes applicable GST and TCS.'] : []),

    ...(fixedSale && fixedNet === null ? ['Enter an agreed amount and complete the supplier and customer tax inputs. The gross amount must reconcile to the paise.'] : []),
    ...(supplierObligations && !corpus ? ['Check supplier TCS evidence and credit amounts.'] : []),
    ...(centralized && (!projection || !packageAllocationValid)
      ? ['Check supplier tax inputs and allocate booking expenses and bundled costs to a priced package.'] : []),
    ...(booking && selected.some(cost => cost.currency !== 'INR' && cost.amount !== 0 && !cost.rateOverride?.trim())
      ? ['Enter the agreed supplier INR exchange rate for foreign-currency costs.'] : []),
    ...(!supplierTotals.valid ? ['Check supplier tax amounts and payment splits.'] : []),
    ...(!customerTaxValid ? ['Check the quote’s customer tax amounts and exemption basis.'] : []),
    ...(!profit.valid ? ['Check expenses and TCS recovery references and amounts.'] : []),
  ]
  const statutory = collection?.statutory
  const settlement = statutory && settlementAmounts(settings.taxSettlement, statutory.gst, statutory.tcs)
  const taxMismatch = statutory && collection && (collection.gst !== statutory.gst || collection.tcs !== statutory.tcs)
  const collectionIssues = [
    ...(!booking && !paymentMatches ? ['Allocate the full selling price before tax across the payment splits.'] : []),
    ...(!booking && (!settings.customerTerms || !collection?.reviewed) ? ['Complete the customer tax assessment and record its basis.'] : []),
    ...(collection?.taxableBasesMatch === false ? ['Match each tax’s exempt split amounts to the tax assessment.'] : []),
    ...(taxMismatch ? ['Split GST and TCS must each match the tax assessment.'] : []),
    ...(settlement && !settlement.valid ? ['Check statutory payments and their challan or credit reference.'] : []),
    ...(!cash.valid ? ['Enter a valid amount for other cash received.'] : []),
    ...(cash.flagged ? ['Cash reaches the ₹2,00,000 receipt limit. Review cash for the same payer, day, transaction and event.'] : []),
    ...(!taxReviewed ? ['Review applicable supplier and customer taxes before statutory issuance.'] : []),
    ...(settings.illustrativePricing ? ['Illustrative arithmetic only. This sample is ineligible for issuance and distribution.'] : []),
  ]
  const reconciliationKey = pricingFingerprint({ inputs: [
    payments, settings.customerTerms, settings.relatedCash, settings.taxSettlement,
    settings.directExpenses, collectionBase, supplierTotals.payable, profit.projectedCash,
  ] }, null)
  const eligible = ready && categoryCountsValid && reconciled && financialIssues.length === 0 &&
    collectionIssues.length === 0 && collection?.reconciled && settings.reconciliationKey === reconciliationKey
  const distributable = eligible ? Math.max(0, profit.projectedCash) : null
  return {
    routineEstimate, fixedSale, fixedNet, beforeExpensesProfit, effectiveSaleMarkup, estimateOverseasPackage, tripType, centralized, supplierObligations, supplierReviewPending, corpus, projection, projectedShareableProfit, assessmentKey, assessmentComplete, taxReviewed, markupAmount, distributableCashProjection,
    byCategory, selected, settings, incompleteRows, validPercentages, ready, financialIssues, collectionIssues, profit, supplier, supplierTotals, collection, collectionBase, paymentMatches, settlement, reconciliationKey, distributable,
    supplierTotal, taxExclusiveSales, flightsSellingPrice, originalSellingPrice, discount, discountValid, actualProfit, actualMarkup, sellingSubtotal, totalWithFlights,
    gst, tcs, flightGst, flightTcs, total, count, counts, children, childSplitValid, categoryCountsValid,
    packageLines, originalComponents, packagePerPerson, landByBasis, suggestedBase, perPersonPrices, allocatedTotals, expectedTotals, difference, reconciled,
  }
}
export type PricingResult = ReturnType<typeof calculate>
