import { costingServiceNames, costingSupplierName } from '@/lib/team/costingServices'
import { emptySupplierInvoice, type SupplierInvoice } from '@/lib/team/supplierObligations'
import { effectiveCustomerTerms, effectiveSupplierTerms, supplierDefaults, unassessedCustomerTerms, type CustomerTerms, type SupplierTerms, type Tax } from '@/lib/team/pricingFinance'
import type { TripType } from '@/lib/team/tripType'
import { Check, Field } from './PricingControls'
import type { BookingPricing, Cost, PricingResult, PricingSettings } from './pricingModel'
import styles from './PricingWorkspace.module.css'

const taxKeys = ['gst', 'tcs'] as const

function Rate({ label, tax, update, useInvoiceAmount }: { label: string; tax: Tax; update: (tax: Tax) => void; useInvoiceAmount?: boolean }) {
  return <>
    <Check label={label} checked={tax.applies} onChange={applies => update({ ...tax, applies })} />
    {tax.applies && !useInvoiceAmount && <Field label={`${label} rate (%)`} numeric value={tax.rate}
      onChange={rate => update({ ...tax, rate })} />}
  </>
}

function CustomerTaxes({ terms = unassessedCustomerTerms, tripType, qualifying, estimateOverseasPackage, update }: {
  terms?: CustomerTerms; tripType?: TripType | null; qualifying?: boolean; estimateOverseasPackage?: boolean; update: (terms: CustomerTerms) => void
}) {
  const effective = effectiveCustomerTerms(terms, tripType, qualifying, estimateOverseasPackage) ?? terms
  const domestic = tripType === 'domestic'
  return <>
    {taxKeys.filter(key => !domestic || key === 'gst').map(key => {
      const tax = effective[key]
      const label = key === 'tcs' ? 'Customer overseas tour TCS' : 'Customer GST'
      return <div key={key}>
        <Rate label={label} tax={tax} update={next => update({ ...terms, [key]: { ...tax, ...next } })} />
        <Field label={`${label} treatment and basis`} value={tax.basis}
          onChange={basis => update({ ...terms, [key]: { ...tax, basis } })} />
        {tax.applies && <Field label={`${label} excluded selling amount`} currency value={tax.exempt}
          onChange={exempt => update({ ...terms, [key]: { ...tax, exempt } })} />}
      </div>
    })}
    {!domestic && effective.tcs.applies && <>
      <Check label="Include attributable GST in customer TCS base" checked={terms.tcsOnGst}
        onChange={tcsOnGst => update({ ...terms, tcsOnGst })} />
      {terms.tcsOnGst && <Field label="GST excluded from customer TCS base" currency
        value={terms.gstExcludedFromTcs} onChange={gstExcludedFromTcs => update({ ...terms, gstExcludedFromTcs })} />}
    </>}
  </>
}

export default function BookingTaxControls({ result, booking, update, updateSupplier, primaryVendor, inline = false }: {
  result: PricingResult
  primaryVendor: string
  inline?: boolean
  booking: BookingPricing
  update: (patch: Partial<PricingSettings>) => void
  updateSupplier: (id: string, patch: Partial<Pick<Cost, 'supplierTerms' | 'rateOverride' | 'rateLocked'>>) => void
}) {
  const { tripType } = result
  const domestic = tripType === 'domestic'
  const Panel = inline ? 'div' : 'details'
  return <Panel className={inline ? styles.inlineTaxControls : undefined}>
    {!inline && <summary>Supplier and customer tax settings</summary>}
    {!inline && <p className={styles.note}>Classify each service by how it is sold. Services sold separately use their own customer tax assessment. Record the basis for exclusions and for taxes that do not apply.</p>}
    <div className={inline ? styles.invoiceGrid : undefined}>
    {result.selected.map(cost => {
      const terms = cost.supplierTerms ?? supplierDefaults
      const effective = effectiveSupplierTerms(terms, tripType)
      const group = booking.services[cost.id]
      const name = cost.description || costingServiceNames[cost.category]
      const changeSupplier = (patch: Partial<SupplierTerms>) => updateSupplier(cost.id, { supplierTerms: { ...terms, ...patch } })
      return <fieldset key={cost.id} className={inline ? styles.invoiceCard : "my-3 rounded border p-3"}>
        <legend>{costingSupplierName(cost.supplierName, primaryVendor)} · {name}</legend>
        {cost.currency !== 'INR' && <Field label={`Supplier ROE (INR per ${cost.currency})`}
          value={cost.rateOverride ?? ''} onChange={rateOverride => {
            if (/^\d*(?:\.\d*)?$/.test(rateOverride)) {
              updateSupplier(cost.id, { rateOverride, rateLocked: false })
            }
          }} />}
        {result.supplierObligations && <>
          {cost.currency !== 'INR' && <Check label="Lock supplier ROE" checked={cost.rateLocked === true}
            onChange={rateLocked => updateSupplier(cost.id, { rateLocked })} />}
          <label className={styles.field}>Supplier price basis
            <select className={styles.control} value={terms.priceBasis ?? 'unknown'} onChange={event => {
              const priceBasis = event.target.value
              if (priceBasis === 'inclusive' || priceBasis === 'exclusive' || priceBasis === 'unknown') changeSupplier({ priceBasis })
            }}>
              <option value="unknown">Pending confirmation</option>
              <option value="exclusive">Tax exclusive</option>
              <option value="inclusive">Tax inclusive</option>
            </select>
          </label>
          <label className={styles.field}>GST ITC eligibility
            <select className={styles.control} value={terms.itcEligibility ?? 'pending'} onChange={event => {
              const itcEligibility = event.target.value
              if (itcEligibility === 'full' || itcEligibility === 'partial' || itcEligibility === 'ineligible' || itcEligibility === 'pending') {
                changeSupplier({ itcEligibility })
              }
            }}>
              <option value="pending">Pending invoice verification</option>
              <option value="full">Fully eligible</option>
              <option value="partial">Partially eligible</option>
              <option value="ineligible">Not eligible</option>
            </select>
          </label>
          <SupplierInvoiceFields invoice={terms.invoice ?? emptySupplierInvoice}
            update={invoice => changeSupplier({ invoice })} />
          {result.supplier.get(cost.id)?.pending && <p className={styles.note}>Pending supplier evidence and CA confirmation.</p>}
        </>}
        {domestic && <Check label="Qualifying supplier tour-operator service" checked={terms.qualifyingTourService === true}
          onChange={qualifyingTourService => changeSupplier({ qualifyingTourService })} />}
        {taxKeys.filter(key => !domestic || key === 'gst').map(key => <Rate key={key} label={key === 'tcs' ? 'Supplier overseas tour TCS' : 'Supplier GST'} tax={effective[key]}
          useInvoiceAmount={key === 'gst' && result.supplierObligations && !!terms.gstInvoiceAmount}
          update={tax => changeSupplier({ [key]: tax })} />)}
        {result.supplierObligations && effective.gst.applies && <Field label="Supplier GST amount for this cost line (optional)"
          currency value={terms.gstInvoiceAmount ?? ''} onChange={gstInvoiceAmount => changeSupplier({ gstInvoiceAmount })} />}
        {effective.gst.applies && (!result.supplierObligations || terms.itcEligibility === 'partial') && <Field label="Eligible supplier GST ITC" currency value={terms.recoverableGst}
          onChange={recoverableGst => changeSupplier({ recoverableGst })} />}
        {!domestic && terms.tcs.applies && <Check label="Include GST in supplier TCS base" checked={terms.tcsOnGst}
          onChange={tcsOnGst => changeSupplier({ tcsOnGst })} />}
        <label className={styles.field}>Customer sale treatment
          <select className={styles.control} value={group ?? ''} onChange={event => {
            const value = event.target.value
            if (value === 'package' || value === 'separate') {
              update({ bookingPricing: { ...booking, services: { ...booking.services, [cost.id]: value } } })
            }
          }}>
            <option value="" disabled>Choose treatment</option>
            <option value="package">Part of package sale</option>
            <option value="separate">Sold separately</option>
          </select>
        </label>
        {group === 'separate' && <CustomerTaxes terms={booking.separateTerms[cost.id]} tripType={tripType}
          update={terms => update({ bookingPricing: {
            ...booking, separateTerms: { ...booking.separateTerms, [cost.id]: terms },
          } })} />}
      </fieldset>
    })}
    {result.selected.some(cost => booking.services[cost.id] === 'package') &&
      <fieldset className={inline ? styles.invoiceCard : "my-3 rounded border p-3"}>
        <legend>Package sale</legend>
        {(domestic || result.estimateOverseasPackage) && <Check label="Qualifying customer tour-operator package" checked={booking.qualifyingTourPackage === true}
          onChange={qualifyingTourPackage => update({ bookingPricing: { ...booking, qualifyingTourPackage } })} />}
        <CustomerTaxes terms={result.settings.customerTerms} tripType={tripType} qualifying={booking.qualifyingTourPackage}
          estimateOverseasPackage={result.estimateOverseasPackage}
          update={customerTerms => update({ customerTerms })} />
      </fieldset>}
    </div>
    <div className={inline ? styles.worksheetChecks : "my-3"}>
      <Check label="Apply markup to visas" checked={result.settings.visaMarkupApplies === true}
        onChange={visaMarkupApplies => update({ visaMarkupApplies })} />
      <Check label="Apply markup to insurance" checked={result.settings.insuranceMarkupApplies === true}
        onChange={insuranceMarkupApplies => update({ insuranceMarkupApplies })} />
      <Check label="Apply markup to flights" checked={result.settings.flightMarkupApplies === true}
        onChange={flightMarkupApplies => update({ flightMarkupApplies })} />
    </div>
    <Field label="Direct booking expenses" currency value={result.settings.directExpenses ?? ''}
      onChange={directExpenses => update({ directExpenses })} />
    {result.supplierObligations && !domestic && <Panel>
      {inline ? <h4>Supplier TCS evidence and Company Corpus</h4> : <summary>Supplier TCS evidence and Company Corpus</summary>}
      {(result.settings.supplierTcsEvents ?? []).map(event => {
        const change = (patch: Partial<typeof event>) => update({ supplierTcsEvents:
          result.settings.supplierTcsEvents?.map(row => row.id === event.id ? { ...row, ...patch } : row) })
        return <fieldset key={event.id} className="my-2">
          <label className={styles.field}>Credit event
            <select className={styles.control} value={event.kind} onChange={e => {
              const kind = e.target.value
              if (kind === 'verified' || kind === 'utilized' || kind === 'recovered') change({ kind })
            }}>
              <option value="verified">Verified against PAN</option>
              <option value="utilized">Utilized credit</option>
              <option value="recovered">Recovered in cash</option>
            </select>
          </label>
          <Field label="Evidence reference" value={event.reference} onChange={reference => change({ reference })} />
          <Field label="Amount" currency value={event.amount} onChange={amount => change({ amount })} />
          <button type="button" className={styles.button} onClick={() => update({ supplierTcsEvents:
            result.settings.supplierTcsEvents?.filter(row => row.id !== event.id) })}>Remove entry</button>
        </fieldset>
      })}
      <button type="button" className={styles.button} onClick={() => update({ supplierTcsEvents: [
        ...(result.settings.supplierTcsEvents ?? []), { id: crypto.randomUUID(), reference: '', amount: '', kind: 'verified' },
      ] })}>Add TCS evidence</button>
    </Panel>}
    {!domestic && <p className={styles.note}>The Company Corpus tax asset is separate from cash available for distribution.</p>}
    <Field label="CA verification reference" value={booking.reviewReference ?? ''}
      onChange={reviewReference => update({ bookingPricing: { ...booking, reviewReference } })} />
    <button type="button" className={styles.button}
      disabled={result.supplierReviewPending || result.taxReviewed || !result.ready || !result.assessmentComplete || !result.supplierTotals.valid || !booking.reviewReference?.trim()}
      onClick={() => update({ bookingPricing: { ...booking, reviewedKey: result.assessmentKey } })}>
      Record CA verification
    </button>
  </Panel>
}

function SupplierInvoiceFields({ invoice, update }: { invoice: SupplierInvoice; update: (value: SupplierInvoice) => void }) {
  return <>
    <Field label="Invoice supplier" value={invoice.supplier} onChange={supplier => update({ ...invoice, supplier })} />
    <Field label="Supplier invoice number" value={invoice.number} onChange={number => update({ ...invoice, number })} />
    <Field label="Supplier GSTIN" value={invoice.gstin} onChange={gstin => update({ ...invoice, gstin })} />
    <label className={styles.field}>Supplier invoice date
      <input type="date" className={styles.control} value={invoice.date}
        onChange={event => update({ ...invoice, date: event.target.value })} />
    </label>
    <label className={styles.field}>Invoice verification
      <select className={styles.control} value={invoice.status} onChange={event => {
        const status = event.target.value
        if (status === 'awaited' || status === 'received' || status === 'verified') update({ ...invoice, status })
      }}>
        <option value="awaited">Awaited</option>
        <option value="received">Received, pending verification</option>
        <option value="verified">Verified</option>
      </select>
    </label>
    {invoice.status === 'verified' && <Field label="Verification reference" value={invoice.verificationReference}
      onChange={verificationReference => update({ ...invoice, verificationReference })} />}
  </>
}
