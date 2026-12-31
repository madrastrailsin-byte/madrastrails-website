'use client'

import { useRef, useState, type FormEvent } from 'react'
import { createSupabaseBrowserClient } from '@/lib/supabase/browser'
import { postedFinanceTotals, type LedgerMoney, type PostedFinance } from '@/lib/team/postedFinance'
import FinanceReversal from './FinanceReversal'
import { inr } from './useDashboardFinance'

const types = {
  supplier_invoice: 'Verify supplier invoice',
  supplier_complete: 'Verify supplier register is complete',
  supplier_allocation: 'Allocate a supplier payment to an invoice',
  supplier_refund: 'Record supplier refund',
  customer_obligation: 'Verify historical customer payable',
  gst_assessment: 'Record customer GST assessment',
  tcs_assessment: 'Record customer TCS assessment',
  gst_remittance: 'Record GST remittance',
  tcs_remittance: 'Record TCS remittance',
  itc_utilization: 'Record supplier GST ITC utilization',
  itc_recovery: 'Record supplier GST ITC recovery',
  supplier_tcs_verified: 'Verify supplier TCS credit',
  supplier_tcs_utilized: 'Record supplier TCS utilization',
  supplier_tcs_recovered: 'Record supplier TCS cash recovery',
  expense_obligation: 'Verify total direct expenses',
  expense_payment: 'Record direct expense payment',
}
type Kind = keyof typeof types
type Booking = { id: string; reference: string; customer_name: string; ledger?: PostedFinance }
export type FinancePostingEvent = {
  id: string; query_id: string; kind: Kind; amount: LedgerMoney; event_date: string; reference: string;
  reversal_reason: string | null
}
type VendorPayment = { id: string; query_id: string; amount: LedgerMoney; vendor_name: string; transaction_reference?: string; reversed?: boolean }

const cashKinds: Kind[] = ['supplier_refund','gst_remittance','tcs_remittance','itc_recovery','supplier_tcs_recovered','expense_payment']
const supplierKinds: Kind[] = ['supplier_invoice','supplier_complete','supplier_allocation','supplier_refund']
const show = (amount: number | null) => amount === null ? 'Pending' : inr(amount / 100)
const value = (amount: LedgerMoney) => amount === null ? 'Pending' : inr(Number(amount))

export default function PostedFinanceRegister({ bookings, events, payments, supplierOnly, onSaved, fixedBooking = false }: {
  bookings: Booking[]; events: FinancePostingEvent[]; payments: VendorPayment[]
  supplierOnly: boolean; onSaved: () => void; fixedBooking?: boolean
}) {
  const [selection, setSelection] = useState(fixedBooking ? bookings[0]?.id ?? '' : '')
  const [kind, setKind] = useState<Kind>(supplierOnly ? 'supplier_invoice' : 'gst_assessment')
  const [pending, setPending] = useState(false)
  const [notice, setNotice] = useState('')
  const request = useRef<{ key: string; signature: string } | null>(null)
  const booking = bookings.find(row => row.id === selection)
  const ledger = booking?.ledger
  const totals = ledger && postedFinanceTotals(ledger)
  const eventList = events.filter(entry => entry.query_id === selection && (!supplierOnly || supplierKinds.includes(entry.kind)))
  const needsPayment = kind === 'supplier_allocation' || kind === 'supplier_refund'

  async function post(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!booking || pending) return
    const form = event.currentTarget
    const input = Object.fromEntries(Array.from(new FormData(form), ([key, field]) => [key, String(field).trim()]))
    const signature = JSON.stringify([selection, kind, input])
    if (request.current && request.current.signature !== signature) {
      setNotice('Retry the original posting details or reload the register to check whether it was saved.')
      return
    }
    request.current ??= { key: crypto.randomUUID(), signature }
    setPending(true)
    setNotice('')
    try {
      const { error } = await createSupabaseBrowserClient().rpc('record_team_posted_finance_event', {
        p_id: request.current.key, p_query: selection, p_kind: kind, p_body: input,
      })
      if (error) {
        if (['22023','22P02','23505'].includes(error.code)) request.current = null
        throw error
      }
      request.current = null
      form.reset()
      onSaved()
    } catch (error) {
      setNotice((error as { message?: string })?.message || 'Unable to confirm the posting.')
    } finally {
      setPending(false)
    }
  }

  if (fixedBooking && !bookings.length) return <p>Ledger reconciliation is not available for this booking. PDF evidence remains accessible.</p>
  return <details>
    <summary>{supplierOnly ? 'Supplier obligations and allocations' : 'Tax and historical reconciliation postings'}</summary>
    {!fixedBooking && <label>Booking <select value={selection} disabled={pending} onChange={e => setSelection(e.target.value)}>
      <option value="">Select booking</option>
      {bookings.map(row => <option value={row.id} key={row.id}>{row.reference} · {row.customer_name}</option>)}
    </select></label>}
    {ledger && totals && <>
      <dl className="mt-finance-fields">
        <div><dt>Verified supplier payable</dt><dd>{value(ledger.supplier_payable)}</dd></div>
        <div><dt>Net supplier payments</dt><dd>{value(ledger.supplier_paid)}</dd></div>
        <div><dt>Unallocated supplier payments and advances</dt><dd>{show(totals.unallocated)}</dd></div>
        <div><dt>Supplier outstanding against verified obligations</dt><dd>{show(totals.supplierOutstanding)}</dd></div>
        {!supplierOnly && <>
          <div><dt>GST remitted</dt><dd>{value(ledger.gst_remitted)}</dd></div>
          <div><dt>TCS remitted</dt><dd>{value(ledger.tcs_remitted)}</dd></div>
          <div><dt>Verified GST ITC remaining</dt><dd>{show(totals.itcAvailable)}</dd></div>
          <div><dt>Supplier invoices with ITC pending</dt><dd>{ledger.gst_itc_pending_invoices ?? 'Pending'}</dd></div>
          <div><dt>GST ITC utilized</dt><dd>{value(ledger.gst_itc_utilized)}</dd></div>
          <div><dt>GST ITC recovered in cash</dt><dd>{value(ledger.gst_itc_recovered)}</dd></div>
          <div><dt>Supplier TCS verified tax asset</dt><dd>{show(totals.corpus?.verifiedTaxAsset ?? null)}</dd></div>
          <div><dt>Supplier TCS recovered for Company Corpus</dt><dd>{show(totals.corpus?.recoveredSupplierTcs ?? null)}</dd></div>
          <div><dt>Provisional cash remainder</dt><dd>{show(totals.cash.provisionalCash)}</dd></div>
          <div><dt>Actual distributable cash</dt><dd>Pending approval</dd></div>
        </>}
      </dl>
      {supplierOnly && ledger.supplier_invoices.length > 0 && <ul>
        {ledger.supplier_invoices.map(invoice => <li key={invoice.id}>
          {invoice.supplier} · {invoice.reference} · {value(invoice.amount)} · Allocated {value(invoice.paid)} · ITC {invoice.eligibility}
        </li>)}
      </ul>}
      <form className="mt-finance-entry" onSubmit={post}>
        <fieldset className="mt-finance-fields" disabled={pending}>
          <label>Posting type <select value={kind} onChange={e => setKind(e.target.value as Kind)}>
            {(Object.keys(types) as Kind[]).filter(key => supplierOnly === supplierKinds.includes(key)).map(key =>
              <option value={key} key={key}>{types[key]}</option>)}
          </select></label>
          <label>Date <input type="date" name="date" required /></label>
          <label>{kind === 'supplier_invoice' ? 'Verified invoice number or reference' : 'Evidence reference'}
            <input name="reference" required maxLength={160} /></label>
          {kind !== 'supplier_complete' && <label>Amount (₹) <input name="amount" type="number" step="0.01" min="0" required /></label>}
          {cashKinds.includes(kind) && <label>Unique cash movement reference <input name="cash_key" required maxLength={160} /></label>}
          {kind === 'supplier_invoice' && <>
            <label>Supplier <input name="supplier" maxLength={200} required /></label>
            <label>Invoice GST (₹) <input name="gst" type="number" step="0.01" min="0" required /></label>
            <label>Eligible GST ITC (₹) <input name="itc" type="number" step="0.01" min="0" required /></label>
            <label>Supplier TCS (₹) <input name="tcs" type="number" step="0.01" min="0" required /></label>
            <label>ITC eligibility <select name="eligibility">
              <option value="pending">Pending verification</option><option value="full">Fully eligible</option>
              <option value="partial">Partially eligible</option><option value="ineligible">Not eligible</option>
            </select></label>
          </>}
          {needsPayment && <label>Original supplier payment <select name="payment_id" required defaultValue="">
            <option value="" disabled>Select payment</option>
            {payments.filter(payment => payment.query_id === selection && !payment.reversed).map(payment =>
              <option key={payment.id} value={payment.id}>{payment.vendor_name} · {payment.transaction_reference} · {value(payment.amount)}</option>)}
          </select></label>}
          {kind === 'supplier_allocation' && <label>Verified invoice <select name="invoice_id" required defaultValue="">
            <option value="" disabled>Select invoice</option>
            {ledger.supplier_invoices.map(invoice => <option key={invoice.id} value={invoice.id}>{invoice.supplier} · {invoice.reference}</option>)}
          </select></label>}
          <button type="submit">Save posting</button>
        </fieldset>
      </form>
      {notice && <p role="status">{notice}</p>}
      {eventList.length > 0 && <ul aria-label="Reconciliation history">
        {eventList.map(entry => <li key={entry.id}>
          {types[entry.kind]} · {entry.event_date} · {entry.reference}{entry.amount === null ? '' : ' · ' + value(entry.amount)}
          {entry.reversal_reason ? <span> · Reversed · {entry.reversal_reason}</span>
            : <FinanceReversal id={entry.id} kind="event" onSaved={onSaved} />}
        </li>)}
      </ul>}
    </>}
  </details>
}
