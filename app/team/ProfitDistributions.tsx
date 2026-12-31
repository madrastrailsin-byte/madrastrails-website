'use client'

import { useRef, useState, type FormEvent } from 'react'
import { createSupabaseBrowserClient } from '../../lib/supabase/browser'
import { inr } from './useDashboardFinance'
import styles from './DashboardGlass.module.css'
import ProfitReleaseControls, { type ReviewBooking } from './ProfitReleaseControls'
import { payoutCapacity, type CorpusPosition } from '@/lib/team/profitRelease'

export type Allocation = { recipient: string; percentage: number; allocated: number | null; used: number; available: number | null }
export type FinancialEntry = {
  id: string; reference: string; kind: 'company_expense' | 'profit_distribution' | 'customer_refund';
  counterparty: string; amount: number; transaction_date: string; transaction_reference: string; reversed: boolean
  source?: 'approved_profit' | 'supplier_tcs' | null
}

export default function ProfitDistributions({ allocations, entries, bookings, corpus, onSaved }: {
  allocations: Allocation[]; entries: FinancialEntry[]; bookings: ReviewBooking[]
  corpus?: CorpusPosition; onSaved: () => void
}) {
  const [bookingId, setBookingId] = useState('')
  const [source, setSource] = useState<'approved_profit' | 'supplier_tcs'>('approved_profit')
  const [recipient, setRecipient] = useState('Gideon')
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')
  const request = useRef<{ id: string; signature: string } | null>(null)
  const booking = bookings.find(row => row.id === bookingId)
  const payee = source === 'supplier_tcs' ? 'Company Corpus' : recipient
  const available = payoutCapacity({
    source, recipient: payee, release: booking?.release,
    tcsCash: booking?.tcs_cash?.available, cash: corpus,
  })
  const money = (amount: number | null) => amount === null ? 'Pending' : inr(amount)

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pending || available === null || available <= 0 || !booking || !corpus?.attestation_id) return
    const form = event.currentTarget
    const values = new FormData(form)
    if (values.get('confirmed') !== 'on') return
    const payload = {
      query_id: booking.id, party: payee, source, cash_attestation_id: corpus.attestation_id,
      ...(source === 'approved_profit' ? { approval_id: booking.release.approval_id } : {}),
      amount: values.get('amount'), date: values.get('date'), reference: values.get('reference'),
    }
    const signature = JSON.stringify(payload)
    if (request.current && request.current.signature !== signature) {
      setError('Retry the original transaction or reopen the register to check whether it was recorded.')
      return
    }
    request.current ??= { id: crypto.randomUUID(), signature }
    setPending(true)
    setError('')
    try {
      const { error } = await createSupabaseBrowserClient().rpc('record_team_financial_transaction', {
        p_id: request.current.id,
        p_kind: payee === 'Company Corpus' ? 'company_expense' : 'profit_distribution',
        p_body: payload,
      })
      if (error) {
        if (['23505','22023','22P02'].includes(error.code)) request.current = null
        if (error.code === '23505') throw new Error('This transaction reference is already recorded or the retry details changed.')
        if (error.code === '22023') throw new Error(error.message)
        throw new Error('Unable to confirm the transaction.')
      }
      request.current = null
      form.reset()
      onSaved()
    } catch (problem) {
      setError(problem instanceof Error ? problem.message : 'Unable to confirm the transaction.')
    } finally {
      setPending(false)
    }
  }

  return <>
    {corpus && <>
      <details>
        <summary>Company Corpus</summary>
        <dl className="mt-finance-fields">
          <div><dt>Approved 40% profit allocation</dt><dd>{money(corpus.profit_funded)}</dd></div>
          <div><dt>Available from 40% allocation</dt><dd>{money(corpus.profit_available)}</dd></div>
          <div><dt>Supplier TCS awaiting verification</dt><dd>{money(corpus.tcs_invoiced_pending)}</dd></div>
          <div><dt>Recoverable supplier TCS tax asset</dt><dd>{money(corpus.tcs_tax_asset)}</dd></div>
          <div><dt>Supplier TCS utilized</dt><dd>{money(corpus.tcs_utilized)}</dd></div>
          <div><dt>Supplier TCS cash recovered</dt><dd>{money(corpus.tcs_recovered)}</dd></div>
          <div><dt>Available from supplier TCS recoveries</dt><dd>{money(corpus.tcs_cash_available)}</dd></div>
          <div><dt>Verified cleared cash for new payouts</dt><dd>{money(corpus.cash_verified_remaining)}</dd></div>
        </dl>
      </details>
      <ProfitReleaseControls bookings={bookings} corpus={corpus} onSaved={onSaved} />
    </>}
    <details>
    <summary>Distributions and company expenses</summary>
    <div className={styles.financeTableWrap} role="region" aria-label="Fund balances" tabIndex={0}>
      <table className={styles.financeTable}>
        <thead><tr><th>Fund</th><th>Approved allocation</th><th>Distributed or spent</th><th>Remaining entitlement</th></tr></thead>
        <tbody>{allocations.map(item => <tr key={item.recipient}>
          <th scope="row">{item.recipient} · {item.percentage}%{item.recipient === 'Company Corpus' ? ' · Geetha, MD' : ''}</th>
          <td>{money(item.allocated)}</td><td>{money(item.used)}</td><td>{money(item.available)}</td>
        </tr>)}</tbody>
      </table>
    </div>
    {allocations.some(item => item.allocated === null) &&
      <p>Some balances are pending booking reconciliation and approval.</p>}
    <form className="mt-finance-entry" onSubmit={submit}>
      <h3>{payee === 'Company Corpus' ? 'Record Company Expense' : 'Record Distribution'}</h3>
      <fieldset className="mt-finance-fields" disabled={pending}>
        <label>Booking<select value={bookingId} onChange={event => setBookingId(event.target.value)} required>
          <option value="">Select booking</option>
          {bookings.filter(row => source === 'supplier_tcs' ? (row.tcs_cash?.available ?? 0) > 0
            : row.release.approval_status === 'approved').map(row =>
            <option key={row.id} value={row.id}>{row.reference} · {row.customer_name}</option>)}
        </select></label>
        <label>Funding source<select value={source} onChange={event => {
          setSource(event.target.value === 'supplier_tcs' ? 'supplier_tcs' : 'approved_profit')
          setBookingId('')
        }}>
          <option value="approved_profit">Approved booking profit</option>
          <option value="supplier_tcs">Company Corpus · Supplier TCS cash</option>
        </select></label>
        {source === 'approved_profit' && <label>Recipient<select value={recipient} onChange={event => setRecipient(event.target.value)}>
          {allocations.map(item => <option key={item.recipient}>{item.recipient}</option>)}
        </select></label>}
        {booking && <p>Available for this payment {money(available)}</p>}
        <label>Amount (₹)<input name="amount" type="number" min="0.01" step="0.01"
          max={available === null ? undefined : Math.max(0, available)} required /></label>
        <label>Transaction date<input name="date" type="date" required /></label>
        <label>Transaction reference<input name="reference" maxLength={160} required /></label>
        <label><input type="checkbox" name="confirmed" required /> I verified this bank payment and its funding source.</label>
      </fieldset>
      {error && <p role="alert">{error}</p>}
      <div className="mt-finance-actions">
        <button type="submit" disabled={pending || available === null || available <= 0}>{pending ? 'Saving…' : 'Save Transaction'}</button>
      </div>
    </form>
    <div className={styles.financeTableWrap} role="region" aria-label="Distribution history" tabIndex={0}>
      <table className={styles.financeTable}>
        <thead><tr><th>Reference</th><th>Date</th><th>Recipient</th><th>Type</th><th>Funding source</th><th>Transaction ref.</th><th>Amount</th><th>Status</th></tr></thead>
        <tbody>{entries.filter(entry => entry.kind !== 'customer_refund').map(entry => <tr key={entry.id}>
          <th scope="row">{entry.reference}</th><td>{entry.transaction_date}</td><td>{entry.counterparty}</td>
          <td>{entry.kind === 'company_expense' ? 'Company expense' : 'Profit distribution'}</td>
          <td>{entry.source === 'supplier_tcs' ? 'Supplier TCS recovery' : entry.source === 'approved_profit' ? 'Approved profit' : 'Historical'}</td>
          <td>{entry.transaction_reference}</td><td>{inr(entry.amount)}</td><td>{entry.reversed ? 'Reversed' : 'Recorded'}</td>
        </tr>)}</tbody>
      </table>
    </div>
    </details>
  </>
}
