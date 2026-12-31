import type { ReactNode } from 'react'
import { type Cost, type PricingResult, type PricingSettings } from './pricingModel'
import styles from './PricingWorkspace.module.css'
import BookingTaxControls from './BookingTaxControls'
import CustomerPaymentWorkspace from './CustomerPaymentWorkspace'
import { Field, Check } from './PricingControls'
import { costingServiceNames, type CostingService } from '@/lib/team/costingServices'
import SupplierBookingBalance from './SupplierBookingBalance'

const money = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: 0, maximumFractionDigits: 0}).format

function Line({ label, children, total = false }: {
  label: ReactNode; children: ReactNode; total?: boolean
}) {
  return <div className={total ? styles.ledgerTotal : undefined}>
    <dt>{label}</dt><dd>{children}</dd>
  </div>
}

export default function PricingOverview({ result, update, updateSupplier, primaryVendor, readOnly = false, reviewControls, compliance = false, commercialControls }: {
  readOnly?: boolean
  primaryVendor: string
  result: PricingResult
  update: (patch: Partial<PricingSettings>) => void
  updateSupplier: (id: string, patch: Partial<Pick<Cost, 'supplierTerms' | 'rateOverride' | 'rateLocked'>>) => void
  reviewControls?: ReactNode
  commercialControls?: ReactNode
  compliance?: boolean
}) {
  const { settings, supplierTotals, fixedSale: fixed, projection } = result
  const booking = settings.bookingPricing
  const supplierKnown = result.selected.length > 0 && result.incompleteRows === 0 && supplierTotals.valid
  const priceReady = supplierKnown && result.ready && (!result.centralized || !!projection)
  const taxReady = priceReady && (!booking || result.assessmentComplete)
  const domestic = result.tripType === 'domestic'

  const Details = fixed ? 'section' : 'details'
  const credit = { pending: 0, recoverable: 0, nonrecoverable: 0 }
  for (const cost of result.selected) {
    const amounts = result.supplier.get(cost.id)
    if (!amounts?.valid) continue
    if (amounts.pending || !amounts.verified) {
      credit.pending += amounts.gst
    } else {
      credit.recoverable += amounts.recoverableGst
      credit.nonrecoverable += amounts.nonRecoverableGst
    }
  }

  const financialControls = (
    <Details className={fixed ? styles.worksheetVerification : styles.financialDetails}>
      {fixed ? <><h3>Statutory Verification</h3><p role="status" className={styles.note}>{result.taxReviewed ? 'Internal review recorded' : 'Internal review pending'}</p></> : <summary>Detailed Financial Breakdown</summary>}

      {!fixed && <div className={styles.breakdownGrid}>
        <section>
          <h4>Cost & Profit</h4>
          <dl className={styles.ledger}>
<Line label="Supplier cost before tax">{supplierKnown ? money(result.supplierTotal) : '—'}</Line>
<Line label="Supplier GST">{supplierKnown ? money(supplierTotals.gst / 100) : '—'}</Line>
{!domestic && <Line label="Supplier TCS">{supplierKnown ? money(supplierTotals.tcs / 100) : '—'}</Line>}
<Line label="Markup amount">{priceReady ? money(result.markupAmount / 100) : '—'}</Line>
<Line label="Selling price before discount">
            {priceReady ? money(result.totalWithFlights + result.discount) : '—'}
          </Line>
          </dl>
        </section>
        <section>
          <h4>Tax & Company Corpus</h4>
          <dl className={styles.ledger}>
<Line label="Eligible supplier GST ITC">{supplierKnown ? money(supplierTotals.recoverableGst / 100) : '—'}</Line>
<Line label="Nonrecoverable supplier GST">{supplierKnown ? money(supplierTotals.nonRecoverableGst / 100) : '—'}</Line>
{!domestic && result.corpus && <>
<Line label="Supplier TCS pending verification">{money(result.corpus.pendingSupplierTcs / 100)}</Line>
<Line label="Verified Company Corpus tax asset">{money(result.corpus.verifiedTaxAsset / 100)}</Line>
<Line label="Supplier TCS utilized">{money(result.corpus.utilizedSupplierTcs / 100)}</Line>
<Line label="Supplier TCS recovered in cash">{money(result.corpus.recoveredSupplierTcs / 100)}</Line>
</>}
          </dl>
        </section>
      </div>}

      {fixed && !domestic && projection && result.corpus && <dl className={styles.worksheetLedger}>
        <Line label="Projected Company Corpus">{money(projection.projectedSupplierTcs / 100)}</Line>
        <Line label="Supplier TCS pending verification">{money(result.corpus.pendingSupplierTcs / 100)}</Line>
        <Line label="Verified Company Corpus tax asset">{money(result.corpus.verifiedTaxAsset / 100)}</Line>
        <Line label="Supplier TCS utilized">{money(result.corpus.utilizedSupplierTcs / 100)}</Line>
        <Line label="Supplier TCS recovered">{money(result.corpus.recoveredSupplierTcs / 100)}</Line>
      </dl>

}
      <div className={styles.taxDisplayChoice}><Check checked={settings.showCustomerTaxes !== false}
        onChange={showCustomerTaxes => update({ showCustomerTaxes })}
        label={domestic ? 'Include GST in itinerary' : 'Include GST & TCS in itinerary'} /></div>
      {compliance && result.supplierObligations && !readOnly && <SupplierBookingBalance />}
      {(compliance || !!fixed) && booking && <BookingTaxControls primaryVendor={primaryVendor} result={result} booking={booking}
        update={update} updateSupplier={updateSupplier} inline={!!fixed} />}
      {(!result.discountValid || !result.categoryCountsValid || result.financialIssues.length > 0) &&
        <p role="status" className={styles.validation}>
          {[
            !result.discountValid && 'Check discount.',
            !result.categoryCountsValid && 'Check traveller counts.',
            ...result.financialIssues,
          ].filter(Boolean).join(' ')}
        </p>}
      {(compliance || !!fixed) && reviewControls}
    </Details>
  )

  if (compliance) return <div className={styles.existingWorksheet}>{financialControls}</div>

  return <div className={fixed ? styles.existingWorksheet : styles.pricingContents}>
    {fixed ? <div className={styles.worksheetCards}>
      <section>
        <h3>Supplier Costing</h3>
        <dl className={styles.worksheetLedger}>
          <Line label="Supplier base">{supplierKnown ? money(result.supplierTotal) : '—'}</Line>
          <Line label="Supplier GST">{supplierKnown ? money(supplierTotals.gst / 100) : '—'}</Line>
          {!domestic && <Line label="Supplier TCS">{supplierKnown ? money(supplierTotals.tcs / 100) : '—'}</Line>}
          <Line label="Supplier payable" total>{supplierKnown ? money(supplierTotals.payable / 100) : '—'}</Line>
        </dl>
      </section>
      <section>
        <h3>Existing Sale</h3>
        <Field label={fixed.mode === 'net' ? 'Agreed price before tax' : 'Agreed customer price (tax inclusive)'}
          name="Agreed customer price" currency formatCurrency value={fixed.amount}
          onChange={amount => update({ salePrice: { ...fixed, amount } })} />
        <dl className={styles.worksheetLedger}>
          {fixed.mode === 'net' ? <Line label="Final Customer Payable" total>{taxReady ? money(result.total) : '—'}</Line>
            : <Line label="Subtotal Before Tax">{priceReady ? money(result.totalWithFlights) : '—'}</Line>}
          <Line label={result.taxReviewed ? 'Customer GST' : 'Estimated customer GST'}>{taxReady ? money(result.gst) : '—'}</Line>
          {!domestic && <Line label={result.taxReviewed ? 'Customer TCS' : 'Estimated customer TCS'}>
            {taxReady ? money(result.tcs) : '—'}
          </Line>}
        </dl>
      </section>
      <section>
        <h3>Profit & GST Credit</h3>
        <dl className={styles.worksheetLedger}>
          <Line label="Provisional profit before expenses" total>{priceReady ? money(result.beforeExpensesProfit) : '—'}</Line>
          <Line label="Effective markup">{priceReady && result.effectiveSaleMarkup !== null ? result.effectiveSaleMarkup.toFixed(2) + '%' : '—'}</Line>
          <Line label="GST credit pending review">
            {supplierKnown ? <span className={credit.pending ? styles.pendingCredit : undefined}>{money(credit.pending / 100)}</span> : '—'}
          </Line>
          {credit.recoverable > 0 && <Line label="Verified GST credit">{money(credit.recoverable / 100)}</Line>}
          <Line label="Confirmed nonrecoverable GST">
            {supplierKnown ? credit.pending > 0 && credit.nonrecoverable === 0 ? 'Undetermined' : money(credit.nonrecoverable / 100) : '—'}
          </Line>
        </dl>
      </section>
    </div> : <div className={styles.cleanOverview}>
      <section>
        <h3>Package Pricing</h3>
        <dl className={styles.ledger}>
          <Line label="Markup (%)">
            <input className={styles.control} inputMode="decimal" aria-label="MT Markup"
              value={settings.markupPct} onChange={e => update({ markupPct: e.target.value })} />
          </Line>

          <Line label="Supplier Payable">
            {supplierKnown ? money(supplierTotals.payable / 100) : '—'}
          </Line>
          <Line label="Projected Shareable Profit">
            {priceReady && result.projectedShareableProfit !== null ? money(result.projectedShareableProfit / 100) : '—'}
          </Line>


          <Line label="Selling price before discount" total>
            {priceReady ? money(result.totalWithFlights + result.discount) : '—'}
          </Line>

          <Line label="Projected Company Corpus">
            {supplierKnown && projection ? money(projection.projectedSupplierTcs / 100) : '—'}
          </Line>
        </dl>
<details className={styles.markupPanel}>
          <summary>Markup Preferences</summary>

            <div className={styles.markupChoices}>
              {Array.from(new Set(result.selected.map(cost => cost.category))).map(category => category === 'land'
                ? <label key={category} className={styles.checkLabel}>
                  <input type="checkbox" className={styles.check} checked disabled />
                  Land Package
                </label>
                : <Check key={category} label={costingServiceNames[category]} checked={settings.serviceMarkup?.[category] ?? (result.routineEstimate ? category === 'visa' || category === 'insurance' : category === 'visa' ? settings.visaMarkupApplies === true : category === 'insurance' ? settings.insuranceMarkupApplies === true : category === 'flight' ? settings.flightMarkupApplies === true : true)}
                    onChange={checked => update({ serviceMarkup: { ...settings.serviceMarkup, [category]: checked } })} />)}
            </div>

        </details>

      </section>

      <section>
        <h3>Customer Pricing</h3>
        <dl className={styles.ledger}>
          <Line label="Travellers">{result.count}</Line>

          <Line label="Package price">
            {priceReady ? money(result.totalWithFlights + result.discount) : '—'}
          </Line>
          <Line label="Discount">
            <input className={styles.control} inputMode="numeric" aria-label="Discount"
              value={money(settings.discountInr ?? 0)}
              onFocus={e => e.currentTarget.select()}
              onChange={e => update({ discountInr: Number(e.target.value.replace(/[^0-9]/g, '')) || 0 })} />
          </Line>
          <Line label={result.taxReviewed ? 'Customer GST' : 'Estimated customer GST'}>
            {taxReady ? money(result.gst) : '—'}
          </Line>
          {!domestic && <Line label={result.taxReviewed ? 'Customer TCS' : 'Estimated customer TCS'}>
            {taxReady ? money(result.tcs) : '—'}
          </Line>}

          <div className={styles.finalPayable}>
            <dt>Final Customer Payable</dt>
            <dd>{taxReady ? money(result.total) : '—'}</dd>
            {taxReady && result.count > 0 &&
              <small>{money(result.total / result.count)} per traveller (average)</small>}
          </div>

          {!taxReady && <Line label="Pricing inputs">Complete service costs and tax classification</Line>}
        </dl>
      </section>
    </div>}
    <CustomerPaymentWorkspace primaryVendor={primaryVendor} result={result} readOnly={readOnly} compact={!!fixed}
      customerCost={fixed ? (taxReady ? {
        travellers: result.count,
        beforeTax: result.totalWithFlights,
        gst: result.gst,
        ...(domestic ? {} : { tcs: result.tcs }),
        payable: result.total,
        estimated: !result.taxReviewed,
      } : null) : undefined} />
    {fixed ? commercialControls : financialControls}

  </div>
}
