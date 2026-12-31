'use client'

import { calculate, newBookingPricing } from './pricing/pricingModel'

import ReturnToDashboard from '@/app/team/ReturnToDashboard'
import { HotelCard, type Hotel } from './HotelCard'
import layout from './PackageOptionsLayout.module.css'
import cards from './PackageServiceCards.module.css'
import { createSupabaseBrowserClient } from '@/lib/supabase/browser'

import QueryWorkspaceHeader from '../QueryWorkspaceHeader'
import type { QuotationSummary } from '../QuotesWorkspace'
import styles from '../QueryWorkspace.module.css'
import { useParams, useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { costingServiceNames, costingSupplierName, type CostingService } from '@/lib/team/costingServices'
import type { TripType } from '@/lib/team/tripType'
import type { PricingSettings } from './pricing/pricingModel'
import { useTeamQuote } from '../../../../../../lib/team/useTeamQuote'

// The last two values are retained only to recognize older locally saved rows.
type PricingBasis = 'group' | 'adult' | 'childWithBed' | 'childWithoutBed' | 'child' | 'person'

type Travellers = {
  adults: number
  children: number
  // Child ages are recorded individually; the enquiry's age bands are
  // infant under 2, child 2–11, and adult 12+.
  childAges?: Array<number | ''>
}

import {
  paise, supplierDefaults, supplierAmounts,
  type SupplierTerms
} from '../../../../../../lib/team/pricingFinance'

type Cost = {
  supplierTerms?: SupplierTerms
  id: string
  category: CostingService
  supplierName?: string
  description: string
  currency: string
  // Empty new amounts remain blank until staff enter a supplier price.
  amount: number | ''
  // Missing on older saved rows: treat those as one whole-group amount.
  pricingBasis?: PricingBasis
  // Staff-entered quantity for all per-person rate types.
  quantityOverride?: number | ''
  // Legacy v2 selections: kept to preserve quantities on older saved rows.
  selectedChildIndices?: number[]
  // String preserves partially typed decimal rates and manual overrides.
  rateOverride?: string
  rateLocked?: boolean
}

type PackageOption = {
  id: string
  name: string
  packageTitle?: string
  hotels: Hotel[]
  costs: Cost[]
  pricing?: Partial<PricingSettings>
}

type Quote = {
  queryStatus?: string
  id: string
  queryId: string
  tripType?: TripType | null
  vendorName: string
  title: string
  options?: PackageOption[]
  // Editable for the local demo; later sourced from the customer query.
  travellers?: Travellers
  updatedAt?: string
}

// Reference rates are indicative, not guaranteed supplier/bank transaction rates.
// The free open endpoint supplies USD-based rates for a broad set of currencies.
const FX_ENDPOINT = 'https://open.er-api.com/v6/latest/USD'
const CURRENCIES = [
  'USD', 'AED', 'SGD', 'INR', 'EUR', 'GBP', 'AUD', 'CAD', 'NZD',
  'CHF', 'JPY', 'MYR', 'THB', 'IDR', 'HKD', 'CNY', 'SAR', 'QAR',
  'OMR', 'KWD', 'BHD', 'ZAR', 'MUR', 'SCR', 'KRW', 'VND', 'PHP',
  'LKR', 'NPR', 'BDT', 'TRY', 'GEL', 'PLN', 'SEK', 'NOK', 'DKK',
  'CZK', 'HUF', 'EGP', 'MAD', 'KES', 'TZS',
] as const

type FxState = {
  rates: Record<string, number> | null
  updatedAt: number | null
  status: 'loading' | 'ready' | 'error'
}

const preciseInr = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: 0, maximumFractionDigits: 0}).format
const formatInr = (amount: number) => new Intl.NumberFormat('en-IN', {
  style: 'currency', currency: 'INR', minimumFractionDigits: 0, maximumFractionDigits: 0}).format(Math.ceil(amount))

function isCurrentPricingBasis(basis: PricingBasis): boolean {
  return basis === 'group' || basis === 'adult' ||
    basis === 'childWithBed' || basis === 'childWithoutBed'
}

function suggestedPackageTitle(destination: string) {
  const place = destination.trim()
  const suggestions: Record<string, string> = {
    kerala: "Kerala · Whispers of God's Own Country",
    karnataka: 'Karnataka · Royal Trails',
    singapore: 'Singapore · The Lion City Escape',
    switzerland: 'Switzerland · Alpine Dreams',
    malaysia: 'Malaysia · Tropical Reverie',
    'south africa': 'South Africa · Beyond the Wild',
  }
  return place ? suggestions[place.toLowerCase()] ?? `${place} · Signature Escape` : ''
}
function genericOptionName(name: string) {
  return /^(?:package|destination) option(?: \d+)?$/i.test(name.trim()) || !name.trim()
}

function getQuantity(cost: Cost, travellers?: Travellers): number | null {
  const basis = cost.pricingBasis ?? 'group'
  if (basis === 'group') return 1
  // Older generic child/per-traveller choices need explicit reclassification.
  if (!isCurrentPricingBasis(basis)) return null

  if (cost.quantityOverride !== undefined) {
    const quantity = cost.quantityOverride
    return quantity !== '' && Number.isInteger(quantity) && quantity > 0
      ? quantity : null
  }

  // Backward compatibility: retain previously calculated quantities until edited.
  if (basis === 'adult') {
    const count = travellers?.adults
    return count !== undefined && Number.isInteger(count) && count > 0
      ? count : null
  }
  const previousSelection = cost.selectedChildIndices
  return previousSelection?.length &&
    new Set(previousSelection).size === previousSelection.length
    ? previousSelection.length : null
}

function getAutoRate(currency: string, rates: Record<string, number> | null): number | null {
  if (currency === 'INR') return 1
  if (!rates || !Number.isFinite(rates.INR) || rates.INR <= 0) return null
  const foreignRate = rates[currency]
  if (!Number.isFinite(foreignRate) || foreignRate <= 0) return null
  // Both rates use USD as base: INR per foreign unit = INR/USD ÷ foreign/USD.
  return rates.INR / foreignRate
}

function getEffectiveRate(cost: Cost, rates: Record<string, number> | null): number | null {
  if (cost.currency === 'INR') return 1
  if (cost.rateOverride !== undefined) {
    const manual = Number(cost.rateOverride)
    return cost.rateOverride.trim() && Number.isFinite(manual) && manual > 0 ? manual : null
  }
  return getAutoRate(cost.currency, rates)
}

function calculateInr(
  cost: Cost,
  travellers: Travellers | undefined,
  rates: Record<string, number> | null
): number | null {
  const quantity = getQuantity(cost, travellers)
  if (quantity === null) return null
  if (cost.amount === '' || !Number.isFinite(cost.amount) || cost.amount < 0) return null
  if (quantity === 0 || cost.amount === 0) return 0
  const rate = getEffectiveRate(cost, rates)
  return rate === null ? null : cost.amount * quantity * rate
}

function CostRow({ bookingPricing, tripType, cost, primaryVendor, travellers, rates, onChange, onRemove, rowNumber, expanded, onToggle }: {
  cost: Cost
  primaryVendor: string
  bookingPricing?: boolean
  tripType?: TripType | null
  travellers?: Travellers
  rates: Record<string, number> | null
  onChange: (patch: Partial<Cost>) => void
  onRemove: () => void
  rowNumber: number
  expanded: boolean
  onToggle: () => void
}) {
  const formatMoney = bookingPricing ? preciseInr : formatInr
  const basis = cost.pricingBasis ?? 'group'
  const [amountText, setAmountText] = useState(String(cost.amount))
  const quantity = getQuantity(cost, travellers)
  const automaticRate = getAutoRate(cost.currency, rates)
  const rate = getEffectiveRate(cost, rates)
  const converted = calculateInr(cost, travellers, rates)
  const terms = cost.supplierTerms ?? supplierDefaults

  const gst = { ...terms.gst, rate: terms.gst.rate || '5' }
  const tcs = { ...terms.tcs, rate: terms.tcs.rate || '2' }
  const taxes = converted === null ? null : supplierAmounts(converted, cost.supplierTerms, tripType, !!cost.supplierTerms?.priceBasis)
  const setTerms = (patch: Partial<SupplierTerms>) =>
    onChange({
      supplierTerms: {
        ...terms,
        gst,
        tcs,
        ...patch,
      }
    })
  const currencyIsListed = (CURRENCIES as readonly string[]).includes(cost.currency)
  const rateValue = cost.currency === 'INR' ? '1' : cost.rateOverride !== undefined
    ? cost.rateOverride : automaticRate === null ? '' : String(Number(automaticRate.toFixed(6)))
  return (
    <article className={cards.service}>
      <button type="button" className={cards.serviceHead} aria-expanded={expanded} onClick={onToggle}>
        <span className={cards.index}>{String(rowNumber).padStart(2, '0')}</span>
        <span className={cards.serviceName}><strong>{costingServiceNames[cost.category]}</strong><small>{costingSupplierName(cost.supplierName, primaryVendor) || 'Supplier not entered'} · {basis === 'group' ? 'Entire Group' : basis === 'adult' ? 'Adult' : basis === 'childWithBed' ? 'Child with bed' : basis === 'childWithoutBed' ? 'Child without bed' : 'Review pax category'}</small></span>
        <strong className={cards.amount}>{taxes?.valid && Number.isFinite(taxes.payable) ? formatMoney(taxes.payable / 100) : 'Pending'}</strong>
        <span aria-hidden="true">{expanded ? '−' : '+'}</span>
      </button>
      <div hidden={!expanded} className={cards.serviceBody}>
        <div className={cards.fields}>
          <div className={cards.field}><span>Type of service</span><select aria-label={`Service ${rowNumber}`} value={cost.category}
        onChange={event => onChange({ category: event.target.value as Cost['category'] })}>
        {Object.entries(costingServiceNames).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
      </select></div>
          <div className={cards.field}><span>Supplier name</span><input aria-label={`Supplier name ${rowNumber}`} value={cost.supplierName ?? primaryVendor}
        placeholder={primaryVendor || 'Supplier name'}
        onChange={event => onChange({ supplierName: event.target.value })}
        onBlur={event => {
          if (cost.supplierName === undefined) return
          const supplierName = event.target.value.trim() || undefined
          if (supplierName !== cost.supplierName) onChange({ supplierName })
        }} /></div>
          <div className={cards.field}><span>Pax category</span><select aria-label={`Pax category ${rowNumber}`} value={isCurrentPricingBasis(basis) ? basis : ''}
        onChange={event => onChange({ pricingBasis: event.target.value as PricingBasis,
          quantityOverride: event.target.value === 'group' ? undefined : '', selectedChildIndices: undefined })}>
        {!isCurrentPricingBasis(basis) && <option value="" disabled>Choose category</option>}
        <option value="group">Entire Group</option><option value="adult">Adult</option>
        <option value="childWithBed">Child with bed</option><option value="childWithoutBed">Child without bed</option>
      </select></div>
          <div className={cards.field}><span>Currency</span><select aria-label={`Currency ${rowNumber}`} value={currencyIsListed ? cost.currency : 'OTHER'}
        onChange={event => onChange({ currency: event.target.value, rateOverride: undefined, rateLocked: false })}>
        {CURRENCIES.map(code => <option key={code} value={code}>{code}</option>)}
        <option value="OTHER">Other…</option>
      </select>
      {!currencyIsListed && <input aria-label={`Other currency code ${rowNumber}`} maxLength={3}
        value={cost.currency === 'OTHER' ? '' : cost.currency} placeholder="ISO code"
        onChange={event => onChange({ currency: event.target.value.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 3), rateOverride: undefined, rateLocked: false })} />}
      </div>
          <div className={cards.field}><span>{terms.priceBasis === 'inclusive' ? 'Existing inclusive cost' : 'Unit cost (pre-tax)'}</span><input aria-label={`Unit cost ${rowNumber}`} inputMode="decimal" value={amountText} placeholder="0"
        onFocus={event => event.currentTarget.select()}
        onChange={event => {
          const value = event.target.value
          if (!/^\d*(?:\.\d*)?$/.test(value)) return
          setAmountText(value)
          onChange({ amount: value === '' || value === '.' ? '' : Number(value) })
        }} onBlur={() => setAmountText(String(cost.amount))} /></div>
          <div className={cards.field}><span>Quantity</span>{basis === 'group' ? <input aria-label={`Quantity ${rowNumber}`} value="1" readOnly title="One whole-group amount" /> :
        <input aria-label={`Quantity ${rowNumber}`} inputMode="numeric" pattern="[0-9]*"
          disabled={!isCurrentPricingBasis(basis)} placeholder="Qty"
          value={cost.quantityOverride ?? (basis === 'adult' ? travellers?.adults ?? '' : cost.selectedChildIndices?.length || '')}
          onFocus={event => event.currentTarget.select()}
          onChange={event => { const value = event.target.value; if (/^\d*$/.test(value)) onChange({ quantityOverride: value === '' ? '' : Number(value) }) }} />}
      </div>
          <div className={cards.field}><span>ROE to INR</span><input aria-label={`INR rate ${rowNumber}`} type="number" min="0.0000001" step="any"
        disabled={cost.currency === 'INR' || (!bookingPricing && cost.rateLocked)}
        value={rateValue} placeholder="Rate"
        title={cost.rateOverride !== undefined ? 'Manual rate' : 'Indicative automatic rate'}
        onChange={event => onChange({ rateOverride: event.target.value, ...(bookingPricing ? { rateLocked: false } : {}) })} />
        {cost.rateOverride !== undefined && cost.currency !== 'INR' && !cost.rateLocked && <button type="button" className={styles.rateReset}
          onClick={() => onChange({ rateOverride: undefined })} aria-label={`Use automatic rate ${rowNumber}`}>Auto</button>}
      </div>

          <div className={cards.compactTaxes}>
            <label className={cards.taxToggle}>
              <input type="checkbox"
                checked={gst.applies}
                onChange={e => setTerms({
                  priceBasis: terms.priceBasis === 'inclusive' ? 'inclusive' : 'exclusive',
                  gst: {...gst, applies: e.target.checked},
                  tcs: {...tcs, applies: tripType !== 'domestic' && tcs.applies}
                })}/>
              GST
            </label>

            {gst.applies && <input aria-label="GST rate (%)"
              inputMode="decimal" value={gst.rate}
              onChange={e => setTerms({gst: {...gst, rate: e.target.value}})}/>}

            {tripType !== 'domestic' && <>
              <label className={cards.taxToggle}>
                <input type="checkbox" checked={tcs.applies}
                  onChange={e => setTerms({
                    priceBasis: terms.priceBasis === 'inclusive' ? 'inclusive' : 'exclusive',
                    gst,
                    tcs: {...tcs, applies: e.target.checked},
                    tcsOnGst: terms.priceBasis ? terms.tcsOnGst : true
                  })}/>
                TCS
              </label>

              {tcs.applies && <input aria-label="TCS rate (%)"
                inputMode="decimal" value={tcs.rate}
                onChange={e => setTerms({tcs: {...tcs, rate: e.target.value}})}/>}
            </>}

            <button type="button" className={cards.remove}
              onClick={() => {
                if (window.confirm('Remove this service?')) onRemove()
              }}>Remove service</button>
          </div>
        </div>
      </div>
    </article>
  )
}

function OptionSubtotal({ option, travellers, rates, bookingPricing, tripType, historical }: {
  option: import('./pricing/pricingModel').PackageOption; historical?: boolean; travellers?: Travellers; rates: Record<string, number> | null; bookingPricing?: boolean; tripType?: TripType | null
}) {
  const rows = option.costs.map(cost => {
    const net = calculateInr(cost, travellers, rates)
    if (net === null) return null
    const amounts = supplierAmounts(net, cost.supplierTerms, tripType, !!cost.supplierTerms?.priceBasis)
    return { ...amounts, net: cost.supplierTerms?.priceBasis ? amounts.basePaise / 100 : net }
  })
  const pending = rows.some(row => !row || !row.valid || !Number.isFinite(row.payable))
  const net = rows.reduce((sum, row) => sum + (row ? (bookingPricing ? paise(row.net) / 100 : row.net) : 0), 0)
  const gst = rows.reduce((sum, row) => sum + (row?.gst ?? 0), 0)
  const tcs = rows.reduce((sum, row) => sum + (row?.tcs ?? 0), 0)
  const payable = rows.reduce((sum, row) => sum + (row?.payable ?? 0), 0)
  const result = option.pricing?.financialCalculationVersion === 1 && !historical ? calculate(option, travellers, rates, tripType) : null
  return <div className={cards.totals}>
        {[
          ['Net buying cost', net],
          ['Supplier GST', gst / 100],
          ['Supplier TCS', tcs / 100],
          ['Total supplier payable', payable / 100],
          ...(result ? [['Projected customer payable', result.ready && result.projection && result.assessmentComplete &&
            result.financialIssues.length === 0 ? result.total : null]] : [])
        ].map(([label, amount]) => (
          <div key={String(label)}>
            <span>{label}</span>
            <strong>{pending || amount === null ? 'Pending' : (bookingPricing ? preciseInr : formatInr)(Number(amount))}</strong>
          </div>
        ))}
  </div>
}


type EditorProps = {
  queryId?: string
  quotationId?: string
  queryContext?: string
  quotations?: QuotationSummary[]
  onCreateQuotation?: (vendor: string) => Promise<boolean>
  onPreferQuotation?: (id: string) => Promise<boolean>
  workspaceMessage?: string
}

export default function PackageOptionsEditor({ queryId, quotationId, queryContext, quotations = [], onCreateQuotation, onPreferQuotation, workspaceMessage }: EditorProps = {}) {
  const params = useParams<{ id: string; quoteId: string }>()
  const id = queryId ?? params.id
  const quoteId = quotationId ?? params.quoteId
  const [addingVendor, setAddingVendor] = useState(false)
  const [nextVendor, setNextVendor] = useState('')
  const [vendorBusy, setVendorBusy] = useState(false)
  const [activeOptionId, setActiveOptionId] = useState<string | null>(null)
  const [expandedCostId, setExpandedCostId] = useState<string | null | undefined>(undefined)
  const [queryDetails, setQueryDetails] = useState<{ destination: string; travellers: Travellers } | null>(null)
  const [queryDetailsFailed, setQueryDetailsFailed] = useState(false)
  const router = useRouter()
  const { quote, loaded, message, setMessage, saveQuote, flush } = useTeamQuote<Quote & { referenceRates?: Record<string, string> }>(id, quoteId)
  const referenceRates = quote?.referenceRates ?? {}
  const [fx, setFx] = useState<FxState>({
    rates: null, updatedAt: null, status: 'loading',
  })

  useEffect(() => {
    const controller = new AbortController()
    fetch(FX_ENDPOINT, { signal: controller.signal, cache: 'no-store' })
      .then(async response => {
        if (!response.ok) throw new Error('FX service unavailable')
        const data: {
          result?: string
          rates?: Record<string, number>
          time_last_update_unix?: number
        } = await response.json()
        if (data.result !== 'success' || !data.rates ||
            !Number.isFinite(data.rates.INR) || data.rates.INR <= 0) {
          throw new Error('Invalid FX response')
        }
        setFx({
          rates: data.rates,
          updatedAt: data.time_last_update_unix
            ? data.time_last_update_unix * 1000 : null,
          status: 'ready',
        })
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setFx({ rates: null, updatedAt: null, status: 'error' })
        }
      })
    return () => controller.abort()
  }, [])

  useEffect(() => {
    let active = true
    const db = createSupabaseBrowserClient()
    void Promise.resolve(db.from('team_queries').select('destination,adults,children,infants,seniors,child_ages').eq('id', id).maybeSingle()).then(({data,error}) => {
      if (!active) return
      if (error || !data) { setQueryDetailsFailed(true); return }
      setQueryDetails({ destination: data.destination, travellers: {
        adults: (data.adults ?? 0) + (data.seniors ?? 0),
        children: (data.children ?? 0) + (data.infants ?? 0),
        childAges: [...(Array.isArray(data.child_ages) ? data.child_ages : []), ...Array(data.infants ?? 0).fill(0)],
      } })
    }).catch(() => { if (active) setQueryDetailsFailed(true) })
    return () => { active = false }
  }, [id])
  const historical = quote?.queryStatus === 'Confirmed' || quote?.queryStatus === 'Cancelled'
  const effectiveTravellers = historical ? quote?.travellers : queryDetails?.travellers ?? quote?.travellers
  const primaryDestination = queryDetails?.destination ?? ''

  function save(
    options: PackageOption[],
    travellers?: Travellers,
    rates = referenceRates
  ) {
    if (!quote) {
      setMessage('Quotation not found.')
      return false
    }
    saveQuote({
      ...quote,
      referenceRates: rates,
      options,
      ...((travellers ?? effectiveTravellers) ? { travellers: travellers ?? effectiveTravellers } : {}),
      updatedAt: new Date().toISOString(),
    })
    return true
  }

  function modifyOption(
    optionId: string,
    change: (option: PackageOption) => PackageOption
  ) {
    if (!quote) return
    save((quote.options || []).map(option =>
      option.id === optionId ? change(option) : option
    ))
  }

  function addOption() {
    if (!quote || !primaryDestination || historical) return
    const options = quote.options || []
    const newId = crypto.randomUUID()
    save([...options, {
      id: newId,
      name: primaryDestination,
      packageTitle: suggestedPackageTitle(primaryDestination),
      hotels: [], costs: [], pricing: newBookingPricing(),
    }])
    setActiveOptionId(newId)
    setExpandedCostId(undefined)
  }

  function addHotel(optionId: string) {
    modifyOption(optionId, option => ({
      ...option,
      hotels: [...option.hotels, {
        id: crypto.randomUUID(),
        city: '',
        name: '',
        stars: '4',
        nights: 1,
      }],
    }))
  }

  function updateHotel(
    optionId: string,
    hotelId: string,
    patch: Partial<Hotel>
  ) {
    modifyOption(optionId, option => ({
      ...option,
      hotels: option.hotels.map(hotel =>
        hotel.id === hotelId ? { ...hotel, ...patch } : hotel
      ),
    }))
  }

  function addCost(optionId: string, category: Cost['category']) {
    const costId = crypto.randomUUID()
    const currency = quote?.tripType === 'domestic' ? 'INR' : 'USD'
    modifyOption(optionId, option => ({
      ...option,
      costs: [...option.costs, {
        id: costId, category, supplierName: quote?.vendorName?.trim() || undefined,
        description: '', currency,
        ...(referenceRates[currency] !== undefined ? { rateOverride: referenceRates[currency] } : {}),
        amount: '', pricingBasis: 'group',
      }],
    }))
    setExpandedCostId(costId)
  }

  function updateCost(
    optionId: string,
    costId: string,
    patch: Partial<Cost>
  ) {
    modifyOption(optionId, option => ({
      ...option,
      costs: option.costs.map(cost =>
        cost.id === costId ? { ...cost, ...patch } : cost
      ),
    }))
  }

  async function continueToPricing() {
    if (!quote) return
    const options = quote.options || []
    if (!queryDetails && !historical) { setMessage('Customer holiday details must load before continuing.'); return }
    const travellers = effectiveTravellers
    const pax = (travellers?.adults ?? 0) + (travellers?.children ?? 0)
    if (pax < 1) {
      setMessage('Enter the traveller count before continuing to pricing.')
      return
    }
    if (!options.length || options.some(option => !option.costs.length)) {
      setMessage('Add at least one supplier cost to each package option when available.')
    }
    if (options.some(option => option.costs.some(cost => calculateInr(cost, travellers, fx.rates) === null))) {
      setMessage('Complete the supplier amounts, quantities and INR rates when available.')
    }
    if (!historical && options.some((option, index) => index > 0 && (!option.name.trim() || genericOptionName(option.name)))) {
      setMessage('Enter the destination for every additional option.'); return
    }
    const namedOptions = historical ? options : options.map((option, index) => {
      const destination = index === 0 && genericOptionName(option.name) ? primaryDestination : option.name
      return { ...option, name: destination, packageTitle: option.packageTitle?.trim() || suggestedPackageTitle(destination) }
    })
    if (!save(namedOptions, travellers)) return
    if (!(await flush())) return
    router.push(`/team/queries/${encodeURIComponent(id)}/quotes/${encodeURIComponent(quoteId)}/pricing`)
  }

  if (!loaded) return <main className="p-10">Loading...</main>

  if (!quote) {
    return (
      <main className="p-10">
        Quotation not found. <ReturnToDashboard />
      </main>
    )
  }

  const options = quote.options || []
  const activeOption = options.find(option => option.id === activeOptionId) ?? options[0]
  const quotationDetails = (
    <div className={cards.quoteTools}>
      <button type="button" disabled={!primaryDestination || historical} onClick={addOption}>+ Destination Option</button>
      {quotations.length > 1 && <label className={cards.field}>Quotation
        <select aria-label="Switch vendor quotation" value={quoteId} disabled={vendorBusy}
          onChange={async event => {
            const nextId = event.target.value
            if (await flush()) router.push(`/team/queries/${encodeURIComponent(id)}/quotes/${encodeURIComponent(nextId)}`)
          }}>
          {quotations.map(item => <option key={item.id} value={item.id}>{item.id === quoteId ? quote.vendorName : item.vendor_name}{item.selected ? ' · Preferred' : ''}</option>)}
        </select>
      </label>}
      {onPreferQuotation && (quotations.length > 1 || !quotations.some(item => item.id === quoteId && item.selected)) && <button type="button"
        disabled={vendorBusy || quotations.some(item => item.id === quoteId && item.selected)}
        onClick={async () => {
          setVendorBusy(true)
          try { if (await flush()) await onPreferQuotation(quoteId) } finally { setVendorBusy(false) }
        }}>{quotations.some(item => item.id === quoteId && item.selected) ? 'Preferred for client ✓' : 'Use for client'}</button>}
      <div className={cards.actions}>
        {onCreateQuotation && <button type="button" disabled={vendorBusy} aria-expanded={addingVendor}
          onClick={() => setAddingVendor(value => !value)}>
          {addingVendor ? 'Cancel' : 'Another Quotation'}
        </button>}
      </div>
      {addingVendor && <form className={cards.newVendor} onSubmit={async event => {
        event.preventDefault()
        if (!nextVendor.trim() || vendorBusy || !onCreateQuotation) return
        setVendorBusy(true)
        try {
          if (await flush()) {
            if (await onCreateQuotation(nextVendor)) { setAddingVendor(false); setNextVendor('') }
          }
        } finally { setVendorBusy(false) }
      }}>
        <label className={cards.field}>Additional vendor name<input required value={nextVendor} onChange={event => setNextVendor(event.target.value)} /></label>
        <button type="submit" disabled={vendorBusy}>{vendorBusy ? 'Saving…' : 'Add quotation'}</button>
      </form>}
      {workspaceMessage && <p role="alert" className={styles.hint}>{workspaceMessage}</p>}
    </div>
  )

  return (
    <main className={`${styles.editor} ${styles.sheetEditor} ${cards.workspace}`}>
      <div className="mx-auto max-w-6xl">
        <ReturnToDashboard beforeLeave={flush} />

        <QueryWorkspaceHeader activeTab="quotation" title="Package Options"
          context={queryContext || quote.vendorName}
          quotationId={quoteId}
          onNavigate={async tab => {
            if (tab === 'customer') {
              if (await flush()) router.push(`/team/queries/${encodeURIComponent(id)}`)
              return
            }

            if (tab === 'pricing') { await continueToPricing(); return }
            if (await flush()) router.push(`/team/queries/${encodeURIComponent(id)}/quotes/${encodeURIComponent(quoteId)}/itinerary`)
          }} />

        {fx.status === 'error' && <p role="status" className={styles.hint}>Automatic rates unavailable. Enter INR rates manually.</p>}

        <div className={cards.optionBar}>
          <div className={cards.optionTabs} aria-label="Destination options">
            {options.map((option, index) => <button type="button" key={option.id} aria-pressed={option.id === activeOption?.id} onClick={() => { setActiveOptionId(option.id); setExpandedCostId(undefined) }}>
              Option {String(index + 1).padStart(2,'0')} · {index === 0 ? primaryDestination || option.name : option.name}
            </button>)}
          </div>
          {quotationDetails}
        </div>
        {queryDetailsFailed && <p role="alert" className={cards.note}>Customer holiday details could not load. Existing saved quotation data has been retained.</p>}
        {activeOption && [activeOption].map(option => {
          const index = options.findIndex(item => item.id === option.id)
          const destination = index === 0 ? primaryDestination || option.name : option.name
          return <section key={option.id} className={cards.option}>
            <div className={cards.packageFields}>
              {index > 0 && <label className={cards.field}>Destination<input value={option.name} disabled={historical} onChange={event => modifyOption(option.id, current => ({ ...current, name: event.target.value, packageTitle: current.packageTitle === suggestedPackageTitle(current.name) ? suggestedPackageTitle(event.target.value) : current.packageTitle }))} /></label>}
              <label className={cards.field}>Package name<input value={option.packageTitle ?? (historical ? option.name : suggestedPackageTitle(destination))} disabled={historical} onChange={event => modifyOption(option.id, current => ({ ...current, packageTitle: event.target.value }))} /></label>
              <button type="button" className={cards.remove} disabled={historical || (index === 0 && options.length > 1)} title={index === 0 && options.length > 1 ? 'Remove additional options before removing the primary option' : undefined} onClick={() => {
                if (window.confirm('Remove this package option and its draft services?')) { save(options.filter(item => item.id !== option.id)); setActiveOptionId(null) }
              }}>Remove option</button>
            </div>
            {index === 0 && !historical && primaryDestination && !genericOptionName(option.name) && option.name.trim() !== primaryDestination.trim() && <div className={cards.note}>The saved option name differs from the customer destination. <button type="button" onClick={() => {
              if (window.confirm('Use the customer destination for this option? Its existing name will be retained as the package title if no title has been entered.')) modifyOption(option.id, current => ({...current, name:primaryDestination, packageTitle:current.packageTitle || current.name}))
            }}>Use customer destination</button></div>}
            <details className={cards.hotels}><summary>Hotels &amp; Destinations · {option.hotels.length} {option.hotels.length === 1 ? 'hotel' : 'hotels'}</summary>
              <section className={`${layout.hotels} ${cards.compactHotels}`}>
                <div className={layout.heading}>
                  <h3>Hotels &amp; Destinations</h3>
                  <button type="button" onClick={() => addHotel(option.id)}>+ Hotel</button>
                </div>
                {option.hotels.map((hotel, index) => (
                  <HotelCard key={hotel.id} hotel={hotel} rowNumber={index + 1} quoteId={quoteId}
                    onChange={patch => updateHotel(option.id, hotel.id, patch)}
                    onPhotoChange={async imageUrl => {
                      updateHotel(option.id, hotel.id, { imageUrl })
                      if (!(await flush())) throw new Error('Photo change not saved. Please retry.')
                    }}
                    onRemove={() => modifyOption(option.id, current => ({
                      ...current, hotels: current.hotels.filter(item => item.id !== hotel.id)
                    }))} />
                ))}
                {!option.hotels.length && <p>No hotels added.</p>}
              </section>
            </details>
            <div className={cards.costHeading}><h3>Supplier Costing</h3>
              <label className={cards.addService}>+ Add Service
                <select aria-label={`Add cost service for ${option.name}`} value="" onChange={event => { if (event.target.value) addCost(option.id, event.target.value as Cost['category']) }}>
                  <option value="">Choose service…</option>{Object.entries(costingServiceNames).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                </select>
              </label></div>
            <div className={cards.serviceList}>
              {option.costs.map((cost,index) => <CostRow key={cost.id} tripType={quote.tripType} bookingPricing={!!(quote.tripType || option.pricing?.bookingPricing)} cost={cost} primaryVendor={quote.vendorName} rowNumber={index+1} travellers={effectiveTravellers} rates={fx.rates}
                expanded={(expandedCostId === undefined ? option.costs[0]?.id : expandedCostId) === cost.id} onToggle={() => setExpandedCostId(current => (current === undefined ? option.costs[0]?.id : current) === cost.id ? null : cost.id)}
                onChange={patch => updateCost(option.id,cost.id,patch)} onRemove={() => modifyOption(option.id,current => ({...current,costs:current.costs.filter(item=>item.id!==cost.id)}))} />)}
              {!option.costs.length && <p className={cards.note}>No services added. Choose a service to begin.</p>}
            </div>
            <OptionSubtotal tripType={quote.tripType} bookingPricing={!!(quote.tripType || option.pricing?.bookingPricing)} historical={historical} option={option} travellers={effectiveTravellers} rates={fx.rates} />



          </section>
        })}
        {!options.length && <p className={styles.empty}>No package options yet. Add your first option above.</p>}

        <div className={styles.saveBar}>
          <p className="text-sm text-[#777771]">Changes save automatically.</p>
          <button type="button" onClick={continueToPricing}
            className="rounded-full bg-[#e8e6df] px-7 py-3 text-sm font-semibold text-[#292929] border border-[#cbc8c0] transition-colors hover:bg-[#dcdad3]">
            Save &amp; Continue to Pricing →
          </button>
        </div>

        <p role="status" className="mt-2 text-sm text-[#777771]">
          {message}
        </p>
      </div>
    </main>
  )
}
