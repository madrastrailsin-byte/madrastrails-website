'use client'

import {payerTypes} from '@/lib/team/recipient'

import { useState, useRef, type FormEvent, type ReactNode } from 'react'
import { createSupabaseBrowserClient } from '../../lib/supabase/browser'

const purposes = ['Booking Advance', 'Partial Payment', 'Final Settlement', 'Flight Tickets',
  'Seat Selection', 'Visa', 'Travel Insurance', 'Other']

const OFFICIAL_BANK_ACCOUNT = 'MadrasTrails Official Bank Account'

type Booking = {
  id: string
  reference: string
  customer_name: string
}

export default function FinanceEntry({
  section, bookings, onSaved, onClose, requestOnly = false, prefixRupees = false, omitCollectionTcs = false, hideCollectionTaxes = false, supplierNames
}: {
  supplierNames?: string[]
  requestOnly?: boolean
  section: string
  bookings: Booking[]
  onSaved: () => void
  onClose: () => void
  prefixRupees?: boolean
  omitCollectionTcs?: boolean
  hideCollectionTaxes?: boolean
}) {
  const amountControl = (input: ReactNode) => prefixRupees ? <span className="mt-finance-rupee">
    <span aria-hidden="true">₹</span>{input}
  </span> : input
  const collection = section === 'Collections'
  const refund = section === 'Customer Refunds'
  const customerTransaction = collection || refund
  const compact = collection && bookings.length === 1
  const supplierScoped = section === 'Payments' && supplierNames !== undefined
  const fixedBooking = (compact || supplierScoped) && bookings.length === 1
  const [bookingId, setBookingId] = useState(fixedBooking ? bookings[0].id : '')
  const [purpose, setPurpose] = useState('')
  const [otherSupplier, setOtherSupplier] = useState(false)
  const [party,setParty]=useState(compact ? bookings[0].customer_name : '')
  const [payerType,setPayerType]=useState(compact ? 'individual' : '')
  const today = new Intl.DateTimeFormat('sv-SE', {timeZone:'Asia/Kolkata'}).format(new Date())
  const [mode, setMode] = useState('Bank Transfer')
  const [account, setAccount] = useState('MadrasTrails — IndusInd Bank')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const transactionId = useRef<string | null>(null)

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy) return

    const form = new FormData(event.currentTarget)
    const value = (key: string) => String(form.get(key) ?? '').trim()
    const amount = Number(value('amount'))
    const amountField = event.currentTarget.elements.namedItem('amount') as HTMLInputElement
    if (!/^[0-9]{1,12}([.][0-9]{1,2})?$/.test(value('amount'))) {
      amountField.setCustomValidity('Enter an amount with up to 12 digits and two decimal places.')
      amountField.reportValidity()
      amountField.setCustomValidity('')
      return
    }

    if (!bookings.some(b => b.id === bookingId) ||
        !party.trim() || (collection && !Object.hasOwn(payerTypes,payerType)) || !Number.isFinite(amount) || amount <= 0) {
      setError('Enter valid booking and payment details.')
      return
    }

    const bank = !customerTransaction && !supplierScoped ? OFFICIAL_BANK_ACCOUNT : account === 'Other Account'
      ? value('otherAccount') : account

    if (!bank || !value('reference')) {
      setError('Enter the account and transaction reference.')
      return
    }

    setBusy(true)
    setError('')

    try {

      const db = createSupabaseBrowserClient()

      transactionId.current ??= crypto.randomUUID()
      const { data: savedId, error: saveError } = await db.rpc(collection
        ? (requestOnly ? 'submit_team_payment_request' : 'record_team_customer_collection')
        : supplierScoped && requestOnly ? 'submit_team_supplier_payment_request' : 'record_team_financial_transaction', {

        p_id: transactionId.current,
        ...(!collection && !(supplierScoped && requestOnly) ? { p_kind: refund ? 'customer_refund' : 'vendor_payment' } : {}),
        p_body: {
          query_id: bookingId,
          date: value('date'),
          amount: value('amount'),
          mode,
          account: bank,
          party: party.trim(),
          reference: value('reference'),
          purpose: refund ? value('purpose') : purpose === 'Other' ? 'Other: ' + value('description') : purpose,
          invoice: value('invoice'),
          ...(collection ? { payer_type:payerType, gst: value('gst'), tcs: value('tcs') } : {}),
        },
      })

      if (saveError) {
        if (saveError.code === '23505' && saveError.message === 'Unreferenced collection match')
          throw new Error('An existing collection without a reference matches this booking, day and amount. Reconcile it before entering another payment.')
        if (saveError.code === '23505') throw new Error('Reference already pending or posted, or retry details changed.')
        if (saveError.code === '42501') throw new Error('Check your session and booking assignment.')
        if (saveError.code === '22023') throw new Error('Check the booking and transaction details.')
        throw new Error('Unable to confirm the save.')
      }

      if (requestOnly && savedId !== transactionId.current) throw new Error('Request status unknown.')
      if (!requestOnly) window.dispatchEvent(new Event('team-finance-posted'))
      onSaved()
    } catch (e) {
      setError(
        (e instanceof Error ? e.message : 'Unable to save.') +
        ' Check the ledger before retrying.'
      )
    } finally {
      setBusy(false)
    }
  }

  return (
    <form aria-busy={busy} className={`mt-finance-entry ${(compact || supplierScoped) ? "mt-inline-payment" : ""}`} onSubmit={submit}>
      <h3>{refund ? 'Record Customer Refund' : requestOnly ? 'Request Payment' : collection ? 'Add Payment' : 'Record Vendor Payment'}</h3>

      <div className="mt-finance-fields">
        <label hidden={fixedBooking}>Booking ID
          <select required value={bookingId}
            onChange={e => {
              setBookingId(e.target.value)
              setPayerType('')
              setParty(refund
                ? bookings.find(b => b.id === e.target.value)?.customer_name ?? ''
                : '')
            }}>
            <option value="">Select booking</option>
            {bookings.map(b => (
              <option key={b.id} value={b.id}>
                {b.reference} — {b.customer_name}
              </option>
            ))}
          </select>
        </label>

        {collection&&<label>Payer type
          <select required value={payerType} onChange={e=>{setPayerType(e.target.value);setParty('')}}>
            <option value="">Select payer</option>
            {Object.entries(payerTypes).map(([value,label])=><option key={value} value={value}>{label}</option>)}
          </select></label>}
        <label>{refund ? 'Refund Recipient' : collection ? 'Payer name' : 'Vendor Name'}
          {supplierScoped && supplierNames && supplierNames.length > 0 && !otherSupplier ? <select required value={party} onChange={e => {
            if (e.target.value === '__other_supplier__') {
              setOtherSupplier(true)
              setParty('')
            } else setParty(e.target.value)
          }}>
          <option value="">Select supplier</option>
          {supplierNames.map(name => <option key={name} value={name}>{name}</option>)}
          <option value="__other_supplier__">Other supplier…</option>
        </select> : <input required maxLength={200} pattern=".*\S.*" value={party}
          onChange={e => setParty(e.target.value)} />}
        </label>

        <label>Date
          <input required type="date" name="date" defaultValue={today} max={today} />
        </label>

        <label>{prefixRupees ? 'Amount' : 'Amount (₹)'}
          {amountControl(<input required type="number" name="amount" min="0.01" step="0.01" />)}
        </label>

        {!refund && <label>Payment Mode
          <select value={mode} onChange={e => {
            setMode(e.target.value)
            setAccount(e.target.value === 'Cash'
              ? 'Cash in Hand' : 'MadrasTrails — IndusInd Bank')
          }}>
            <option>Bank Transfer</option>
            <option>UPI</option>
            <option>Card</option>
            <option>Cash</option>
          </select>
        </label>}

        {refund ? null : collection || supplierScoped ? <label >{collection ? "Received Into" : "Paid From"}
          <select value={account}
            onChange={e => setAccount(e.target.value)}>
            {mode === 'Cash' ? (
              <option>Cash in Hand</option>
            ) : (
              <>
                <option>MadrasTrails — IndusInd Bank</option>
                <option>Other Account</option>
              </>
            )}
          </select>
        </label> : <label>Paid From
          <input readOnly value={OFFICIAL_BANK_ACCOUNT} />
        </label>}

        {(collection || supplierScoped) && account === 'Other Account' && (
          <label>Account Details
            <input required name="otherAccount" pattern=".*\S.*" maxLength={200} />
          </label>
        )}

        <label>{mode === 'Cash' && !refund ? 'Cash Reference' : 'Reference No.'}
          <input name="reference" pattern=".*\S.*" required maxLength={160} />
        </label>
        {collection && !requestOnly && !hideCollectionTaxes && <>
          <label>{prefixRupees ? 'GST collected, if verified' : 'GST collected (₹, if verified)'}
            {amountControl(<input name="gst" type="number" min="0" step="0.01" />)}
          </label>
          {!omitCollectionTcs && <label>{prefixRupees ? 'TCS collected, if verified' : 'TCS collected (₹, if verified)'}
            {amountControl(<input name="tcs" type="number" min="0" step="0.01" />)}
          </label>}
        </>}

        {refund ? <label>Purpose<input name="purpose" maxLength={500} /></label> : <>
          <label><span>Payment Purpose <span className="text-red-700">*</span></span>
            <select name="purpose" required value={purpose} onChange={event => setPurpose(event.target.value)}>
              <option value="">Select purpose</option>
              {purposes.map(item => <option key={item}>{item}</option>)}
            </select>
          </label>
          {purpose === 'Other' && <label><span>Description <span className="text-red-700">*</span></span>
            <input required name="description" maxLength={493} pattern=".*\S.*" />
          </label>}
        </>}

        {!customerTransaction && !supplierScoped && (
          <label>Vendor Invoice Reference
            <input name="invoice" maxLength={160} />
          </label>
        )}
      </div>

      {busy && <p role="status">Submitting…</p>}
      {error && <p role="alert">{error}</p>}

      <div className="mt-finance-actions">
        <button type="button" disabled={busy} onClick={onClose}>
          Cancel
        </button>
        <button type="submit" disabled={busy}>
          {busy ? 'Saving…' : requestOnly ? 'Submit for Approval' : (compact || supplierScoped) ? 'Save' : 'Save Transaction'}
        </button>
      </div>
    </form>
  )
}
