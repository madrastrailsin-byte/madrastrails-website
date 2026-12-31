'use client'

import { useWorkspaceParameter } from '@/app/team/useWorkspaceParameter'
import ReturnToDashboard from '@/app/team/ReturnToDashboard'
import Link from 'next/link'
import { useParams, useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { useTeamQuote } from '@/lib/team/useTeamQuote'
import { createSupabaseBrowserClient } from '@/lib/supabase/browser'
import { readQueryWithTripType } from '@/lib/team/queryTripType'
import { parseTripType } from '@/lib/team/tripType'
import { pricingFingerprint, type PublicPriceSnapshot } from '@/lib/team/itineraryPricing'
import { priceSummary, readAcceptedPrice, type AcceptedPrice } from '@/lib/team/acceptedPricing'
import QueryWorkspaceHeader from '../../QueryWorkspaceHeader'
import styles from '../../QueryWorkspace.module.css'
import workspaceStyles from './PricingWorkspace.module.css'
import PricingOverview from './PricingOverview'
import CommercialAcceptance from './CommercialAcceptance'
import { moneyInput, paise } from '@/lib/team/pricingFinance'
import CustomerPaymentWorkspace from './CustomerPaymentWorkspace'
import { existingBookingSale } from '@/lib/team/bookingPricingMode'
import { customerQuotePrice } from './customerQuotePrice'
import {
  calculate, FX_ENDPOINT, type PricingQuote, type PricingSettings, type FxState, type Cost,
} from './pricingModel'

export type { PricingQuote } from './pricingModel'

export default function PricingCalculator({ reviewQuote, compliance = false }: { reviewQuote?: PricingQuote; compliance?: boolean }) {
  const { id, quoteId } = useParams<{ id: string; quoteId: string }>()
  const router = useRouter()
  const { quote, loaded, message, setMessage, saveQuote, flush } = useTeamQuote<PricingQuote>(id, quoteId, reviewQuote)
  const [activeOptionId, setActiveOptionId] = useWorkspaceParameter('option')
  const [canApprove, setCanApprove] = useState(false)
  useEffect(() => {
    if (reviewQuote) return
    let active = true
    void createSupabaseBrowserClient().rpc('is_team_admin').then(({ data }) => {
      if (active) setCanApprove(data === true)
    })
    return () => { active = false }
  }, [reviewQuote])
  const [accepted, setAccepted] = useState<AcceptedPrice | null>(null)
  const [acceptedLoaded, setAcceptedLoaded] = useState(false)
  const [bookingMessage, setBookingMessage] = useState('')
  const [amending, setAmending] = useState(false)
  const [reviewEvidence, setReviewEvidence] = useState('')
  const [agreement, setAgreement] = useState('')
  const [saving, setSaving] = useState(false)
  const historical = !reviewQuote && (quote?.queryStatus === 'Confirmed' || quote?.queryStatus === 'Cancelled')
  const existingSale = !!existingBookingSale(id)
  const retrospectiveDraft = existingSale && historical && acceptedLoaded && !accepted && quote?.queryStatus === 'Confirmed'
  useEffect(() => {
    if (!historical) return
    let active = true
    const db = createSupabaseBrowserClient()
    void readAcceptedPrice(db, id).then(value => {
      if (active) {
        setAccepted(value)
        setAcceptedLoaded(true)
        if (!value) setBookingMessage('Use the booked amounts and recorded payments for reconciliation. The agreed customer price is kept.')
      }
    }).catch(() => { if (active) setBookingMessage('Unable to verify the accepted price.') })
    return () => { active = false }
  }, [historical, id])
  const [fx, setFx] = useState<FxState>({ rates: null, updatedAt: null, status: 'loading' })

  useEffect(() => {
    if (reviewQuote || (historical && !amending && !retrospectiveDraft)) return
    const controller = new AbortController()
    fetch(FX_ENDPOINT, { cache: 'no-store', signal: controller.signal })
      .then(async response => {
        if (!response.ok) throw new Error('FX request failed')
        const data: { result?: string; rates?: Record<string, number>; time_last_update_unix?: number } = await response.json()
        if (data.result !== 'success' || !data.rates || !Number.isFinite(data.rates.INR) || data.rates.INR <= 0) {
          throw new Error('FX data invalid')
        }
        setFx({ rates: data.rates, updatedAt: data.time_last_update_unix ? data.time_last_update_unix * 1000 : null, status: 'ready' })
      })
      .catch(() => {
        if (!controller.signal.aborted) setFx({ rates: null, updatedAt: null, status: 'error' })
      })
    return () => controller.abort()
  }, [reviewQuote, historical, amending, retrospectiveDraft])

  function updatePricing(optionId: string, patch: Partial<PricingSettings>) {
    if (!quote) return
    const next: PricingQuote = {
      ...quote,
      updatedAt: new Date().toISOString(),
      options: (quote.options || []).map(option => option.id === optionId ? {
        ...option,
        pricing: {
          ...option.pricing,
          ...patch,
          pricingValidationVersion: 1,
        },
      } : option),
    }
    saveQuote(next)
  }

  function updateSupplier(optionId: string, costId: string, patch: Partial<Pick<Cost, 'supplierTerms' | 'rateOverride' | 'rateLocked'>>) {
    if (!quote) return
    saveQuote({
      ...quote,
      options: (quote.options ?? []).map(option => option.id === optionId ? {
        ...option,
        costs: option.costs.map(cost => cost.id === costId ? { ...cost, ...patch } : cost),
      } : option),
    })
  }

  async function openItineraryDraft() {
    if (!quote || saving) return
    setSaving(true)
    try {
      if (!(await flush())) return
      router.push(`/team/queries/${encodeURIComponent(id)}/quotes/${encodeURIComponent(quoteId)}/itinerary`)
    } catch {
      setMessage('Unable to save pending changes. Please retry.')
    } finally {
      setSaving(false)
    }
  }

  async function continueToItinerary() {
    if (!quote || historical || saving) return
    setSaving(true)
    try {
      await savePrices()
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'The customer price could not be saved.')
    } finally {
      setSaving(false)
    }
  }

  async function savePrices() {
    if (!quote) return
    if (quote.tripType === null && !reviewQuote) {
      setMessage('Select Domestic or International in Customer Details before saving prices.')
      return
    }
    const results = (quote.options || []).map(option => ({ option, result: calculate(option, quote.travellers, fx.rates, quote.tripType, reviewQuote ? undefined : id) }))
    if (!results.length || results.some(({ result }) =>
      !result.ready || !result.assessmentComplete || result.financialIssues.length > 0 || !result.categoryCountsValid || !result.reconciled || result.count < 1)) {
      const issues = results.flatMap(({ result }) => [
        ...(!result.discountValid ? ['Check the saved discount against the package price.'] : []),
        ...(!result.assessmentComplete ? ['Complete the service tax classification in Finance & Compliance.'] : []),
        ...result.financialIssues,

        ...(!result.ready || !result.categoryCountsValid || !result.reconciled || result.count < 1 ? ['Check supplier costs, traveller counts and totals.'] : []),
      ])
      setMessage([...new Set(issues)].join(' ') || 'Add a package option before continuing.')
      return
    }
    const pricedOptions = results.map(({ option }) => ({
      ...option,
      pricing: { ...option.pricing, pricingValidationVersion: 1 as const },
    }))
    if (!reviewQuote && results.some(({ option }) => option.pricing?.pricingValidationVersion !== 1)) {
      saveQuote({ ...quote, options: pricedOptions })
    }
    if (!(await flush())) return
    const prices: PublicPriceSnapshot = {
      fingerprint: pricingFingerprint(pricedOptions, quote.travellers, quote.tripType),
      tripType: quote.tripType,
      savedAt: new Date().toISOString(),
      bookingFinancials: Object.fromEntries(results.flatMap(({ option, result }) =>
        result.projection && result.projectedShareableProfit !== null && result.supplierObligations && result.taxReviewed
          ? [[option.id, {
            supplierPayable: result.supplierTotals.payable,
            targetShareableProfit: result.projection.targetProfit,
            projectedShareableProfit: result.projectedShareableProfit,
            projectedSupplierTcs: result.projection.projectedSupplierTcs,
            enteredMarkupPercent: Number(result.settings.markupPct),
          }]] : [])),
      options: results.map(({ option, result }) => customerQuotePrice(option.id, result)),
    }
    const itineraryHref = `/team/queries/${encodeURIComponent(id)}/quotes/${encodeURIComponent(quoteId)}/itinerary`
    if (reviewQuote) {
      try {
        const reviewWarnings = [...new Set(results.flatMap(({ result }) => result.collectionIssues))]
        sessionStorage.setItem('crm-pricing-review-itinerary', JSON.stringify({ ...prices, fingerprint: pricingFingerprint(quote.options || [], quote.travellers, quote.tripType), reviewWarnings }))
        router.push(itineraryHref)
      } catch {
        setMessage('Your browser could not save the local itinerary preview.')
      }
      return
    }
    const supabase = createSupabaseBrowserClient()
    const existing = await supabase.from('team_vendor_quotes')
      .select('itinerary,updated_at,options,travellers').eq('id', quoteId).eq('query_id', id).maybeSingle()
    if (existing.error || !existing.data) {
      setMessage(existing.error?.message || 'Unable to load itinerary draft. Run the SQL migration first.')
      return
    }
    const { data: customer, error: customerError } = await readQueryWithTripType(supabase, id, '')
    if (customerError || !customer ||
      pricingFingerprint(existing.data.options, existing.data.travellers, parseTripType(customer.trip_type)) !== prices.fingerprint) {
      setMessage('Pricing changed elsewhere. Reload and check the amounts before continuing.')
      return
    }
    const raw = existing.data.itinerary
    const draft = raw && typeof raw === 'object' && !Array.isArray(raw)
      ? raw as Record<string, unknown> : {}
    const saved = await supabase.from('team_vendor_quotes')
      .update({ itinerary: { ...draft, prices } })
      .eq('id', quoteId).eq('query_id', id).eq('updated_at', existing.data.updated_at).select('id,updated_at').maybeSingle()
    if (saved.error || !saved.data) {
      setMessage(saved.error?.message || 'Unable to save customer prices.')
      return
    }
    router.push(itineraryHref)
  }

  async function postVerified(action: 'review' | 'accept', optionId: string) {
    if (saving || !(action === 'review' ? reviewEvidence : agreement).trim()) return
    setSaving(true)
    try {
      if (!(await flush())) return
      const response = await fetch('/api/team/verified-pricing', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ queryId: id, quoteId, optionId, action, priorId: accepted?.id,
          evidence: action === 'review' ? reviewEvidence : agreement }),
      })
      if (!response.ok) throw new Error((await response.json()).error || 'Unable to verify this price.')
      if (action === 'review') setMessage('Internal pricing review recorded.')
      else if (amending) {
        setAccepted(await readAcceptedPrice(createSupabaseBrowserClient(), id))
        setAmending(false)
      } else router.push(`/team/queries/${id}/quotes/${quoteId}/itinerary`)
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Unable to complete the price verification.')
    } finally { setSaving(false) }
  }

  const pricingHref = `/team/queries/${encodeURIComponent(id)}/quotes/${encodeURIComponent(quoteId)}/pricing`
  const editorHref = `/team/queries/${encodeURIComponent(id)}/quotes/${encodeURIComponent(quoteId)}`
  if (!loaded) return <main className="p-10">Loading pricing…</main>
  if (!quote) return <main className="p-10">Quotation not found. <ReturnToDashboard /></main>

  if (historical && !amending && !retrospectiveDraft) {
    const summary = accepted && priceSummary(accepted.price)
    const money = (paise: number) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: 0, maximumFractionDigits: 0}).format(paise / 100)
    const AcceptedBreakdown = existingSale ? 'section' : 'details'
    return <main className={styles.editor}>
      <div className="mx-auto max-w-6xl">
        <ReturnToDashboard />
        <QueryWorkspaceHeader title={compliance ? "Finance & Compliance" : "Pricing Calculator"} activeTab="pricing" context={quote.vendorName} quotationId={quoteId} />
        {accepted && summary ? <section className={styles.visiblePricingOption}>
          <h2>Accepted price · Revision {accepted.revision}</h2>
          <dl className={workspaceStyles.ledger}>
            {accepted.financial && <><dt>Markup</dt><dd>{accepted.financial.enteredMarkupPercent}%</dd>
            <dt>Shareable Profit (projected at acceptance)</dt><dd>{money(accepted.financial.projectedShareableProfit)}</dd>
            {accepted.trip_type !== 'domestic' && <><dt>Projected Company Corpus</dt><dd>{money(accepted.financial.projectedSupplierTcs)}</dd></>}
            </>}
            <dt>Accepted Customer Payable</dt><dd>{money(summary.payable)}</dd>
            <dt>GST</dt><dd>{money(summary.gst)}</dd>
            {accepted.trip_type !== 'domestic' && <><dt>TCS</dt><dd>{money(summary.tcs)}</dd></>}
          </dl>
          <CustomerPaymentWorkspace primaryVendor={quote.vendorName} compact={existingSale} domestic={accepted.trip_type === 'domestic'}
            customerCost={existingSale && !compliance ? {
              travellers: accepted.price.perPerson?.reduce((count, group) => count + group.count, 0) ?? 0,
              beforeTax: summary.beforeTax / 100, gst: summary.gst / 100, payable: summary.payable / 100, estimated: false,
              ...(accepted.trip_type === 'domestic' ? {} : { tcs: summary.tcs / 100 }),
            } : undefined} />
          {accepted.financial && (!existingSale || compliance) && <AcceptedBreakdown className={workspaceStyles.financialDetails}>
            {existingSale ? <h3>Financial Verification</h3> : <summary>Detailed Financial Breakdown</summary>}
            <dl className={workspaceStyles.ledger}>
              <dt>Accepted selling price before tax</dt><dd>{money(summary.beforeTax)}</dd>
              <dt>Supplier payable at acceptance</dt><dd>{money(accepted.financial.supplierPayable)}</dd>
              <dt>Actual distributable cash</dt><dd>See booking reconciliation</dd>
            </dl>
          </AcceptedBreakdown>}
          {existingSale && <Link href={compliance ? pricingHref : `${pricingHref}?workspace=compliance`}>
            {compliance ? 'Back to Pricing' : 'Finance & Compliance'}
          </Link>}
          <Link href={`/team/queries/${id}/quotes/${accepted.quote_id}/itinerary`}>Open accepted itinerary</Link>
          <Link href={`/team/queries/${id}/price-history`}>Price revision history</Link>
          {canApprove && quote.queryStatus === 'Confirmed' && accepted.quote_id === quoteId &&
            <button type="button" className={styles.savePrices} onClick={() => setAmending(true)}>Prepare amendment</button>}
        </section> : <p role="status">{bookingMessage || 'Loading booked price…'}</p>}
      </div>
    </main>
  }

  const options = quote.options || []
  const travellers = quote.travellers
  const activeOption = options.find(option => option.id === activeOptionId) ?? options[0]

  return (
    <main className={`${styles.editor} ${styles.visiblePricing}`}>
      <div className="mx-auto max-w-6xl">
        {reviewQuote && <p className={styles.pricingNote}>Local review · Sample quotation · Changes stay in this browser.</p>}
        {!reviewQuote && <ReturnToDashboard beforeLeave={flush} />}
        <QueryWorkspaceHeader activeTab="pricing" title={compliance ? "Finance & Compliance" : "Pricing Calculator"}
          context={quote.vendorName} localPricingReview={!!reviewQuote}
          quotationId={quoteId}
          onNavigate={async tab => {
            if (tab === 'customer') {
              if (await flush()) router.push(`/team/queries/${encodeURIComponent(id)}`)
              return
            }

            if (tab === 'itinerary') { await continueToItinerary(); return }
            if (await flush()) router.push(editorHref)
          }} />


        {quote.tripType === null && !reviewQuote && <p className={styles.pricingNote}>Select a Trip Type in Customer Details before issuing prices.</p>}

        {options.length > 1 && <nav aria-label="Package options" className="mt-2 flex flex-wrap gap-2">
          {options.map((option, index) => <button type="button" key={option.id}
            className="rounded-md border border-[#d8d5cd] px-3 py-1 text-sm aria-pressed:bg-[#e8e6df]"
            aria-pressed={option.id === activeOption?.id} onClick={() => setActiveOptionId(option.id)}>
            {option.name || `Package option ${index + 1}`}
          </button>)}
        </nav>}
        {(activeOption ? [activeOption] : []).map(option => {
          const result = calculate(option, travellers, fx.rates, quote.tripType, reviewQuote ? undefined : id)
          const agreed = result.fixedSale?.mode === 'gross' ? moneyInput(result.fixedSale.amount)
            : result.fixedSale && result.ready && result.assessmentComplete ? paise(result.total) : 0
          const workspaceQuery = new URLSearchParams({ option: option.id })
          if (!compliance) workspaceQuery.set('workspace', 'compliance')
          const workspaceHref = `${pricingHref}?${workspaceQuery}`
          return (
            <section key={option.id} className={styles.visiblePricingOption}>
              <div className={styles.pricingTitle}>
                <h2>{option.name || 'Package pricing'}</h2>
                <div className={workspaceStyles.worksheetLinks}>
                  {!reviewQuote && <Link href={workspaceHref} onClick={async event => {
                    event.preventDefault()
                    if (!(await flush())) return
                    // Search-param navigation retains the current amendment state.
                    router.push(workspaceHref)
                  }}>{compliance ? 'Back to Pricing' : 'Finance & Compliance'}</Link>}
                  {!reviewQuote && <Link href={editorHref} onClick={async event => { event.preventDefault(); if (await flush()) router.push(editorHref) }}>Edit supplier costs</Link>}
                </div>
              </div>
              <div className={workspaceStyles.optionLayout}>
                <PricingOverview primaryVendor={quote.vendorName} readOnly={!!reviewQuote} result={result}
                  compliance={compliance}
                  commercialControls={!reviewQuote && existingSale && <CommercialAcceptance key={option.id}
                    queryId={id} quoteId={quoteId} optionId={option.id}
                    agreedPaise={Number.isSafeInteger(agreed) && agreed > 0 ? agreed : null}
                    beforeRecord={flush} />}
                  reviewControls={canApprove && !reviewQuote && (!retrospectiveDraft || compliance) && <div className={styles.saveBar}>
                    <label>Internal review reference <input value={reviewEvidence} onChange={e => setReviewEvidence(e.target.value)} maxLength={500} /></label>
                    <button type="button" disabled={saving || !reviewEvidence.trim()} className={styles.savePrices}
                      onClick={() => void postVerified('review',option.id)}>Record Internal Review</button>
                    {!retrospectiveDraft && <><label>Customer agreement reference <input value={agreement} onChange={e => setAgreement(e.target.value)} maxLength={500} /></label>
                    <button type="button" disabled={saving || !agreement.trim()} className={styles.savePrices}
                      onClick={() => { if (window.confirm('Accept the reviewed price for this option?')) void postVerified('accept',option.id) }}>
                      {amending ? 'Accept amendment' : 'Accept selected price and confirm booking'}
                    </button>
                    {amending && <button type="button" onClick={() => setAmending(false)}>View accepted revision</button>}</>}
                  </div>}
                  update={patch => updatePricing(option.id, patch)}
                  updateSupplier={(costId, patch) => updateSupplier(option.id, costId, patch)} />
              </div>
            </section>
          )
        })}
        {!options.length && <p className={styles.empty}>No package options yet. <Link href={editorHref} onClick={async event => { event.preventDefault(); if (await flush()) router.push(editorHref) }}>Add package options first.</Link></p>}
        <div className={styles.saveBar}>
          {reviewQuote && <Link href={`/team/queries/${encodeURIComponent(id)}`}>Edit sample Customer Details</Link>}
          {!reviewQuote && <button type="button"
            disabled={saving}
            onClick={() => void openItineraryDraft()}
            className={styles.savePrices}>
            Open Itinerary →
          </button>}

          {retrospectiveDraft ? <p>Retrospective pricing worksheet. The booking and collections remain recorded.</p> : amending ? <p>Amending revision {accepted?.revision}. Published prices and existing payments remain recorded.</p>
            : <button type="button" disabled={saving} onClick={() => void continueToItinerary()} className={styles.savePrices}>
              {reviewQuote ? 'Continue to Itinerary Preview →' : 'Save Prices & Continue to Itinerary →'}
            </button>}

        </div>
        <p role="status" className={styles.pricingNote}>{message}</p>

      </div>
    </main>
  )
}
