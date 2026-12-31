'use client'

import { useRef, useState, type FormEvent } from 'react'
import { createSupabaseBrowserClient } from '@/lib/supabase/browser'
import type { PostedFinance } from '@/lib/team/postedFinance'
import { distributableCandidate, parseRupeeEntry, type BookingRelease, type CorpusPosition } from '@/lib/team/profitRelease'
import { inr } from './useDashboardFinance'

export type ReviewBooking = {
  id: string
  reference: string
  customer_name: string
  status: string
  ledger: PostedFinance
  release: BookingRelease
  tcs_cash?: { available: number; recovered: number; spent: number }
}
const money = (value: number | null | undefined) => value == null ? 'Pending reconciliation' : inr(value)

export default function ProfitReleaseControls({ bookings, corpus, onSaved }: {
  bookings: ReviewBooking[]; corpus: CorpusPosition; onSaved: () => void
}) {
  const [bookingId, setBookingId] = useState('')
  const [reserveText, setReserveText] = useState('')
  const [message, setMessage] = useState('')
  const [pending, setPending] = useState(false)
  const request = useRef<{ signature: string; id: string } | null>(null)
  const selected = bookings.find(b => b.id === bookingId && b.status === 'Confirmed')
  const reserve = parseRupeeEntry(reserveText)
  const candidate = selected && reserve !== null ? distributableCandidate(selected.ledger, reserve) : null

  async function submit(event: FormEvent<HTMLFormElement>, action: 'release' | 'cash') {
    event.preventDefault()
    if (pending) return
    const form = event.currentTarget
    const fields = new FormData(form)
    const evidence = String(fields.get('evidence') ?? '').trim()
    const amount = parseRupeeEntry(String(fields.get('cash') ?? ''))
    const payload = action === 'release'
      ? selected && reserve !== null && candidate !== null && {
        p_query: selected.id, p_reserves: reserve / 100, p_expected: candidate / 100,
        p_expected_ledger: selected.ledger, p_evidence: evidence,
      }
      : amount !== null && { p_amount: amount / 100, p_evidence: evidence }
    if (!payload || !evidence || fields.get('confirmed') !== 'on') return
    setPending(true)
    setMessage('')
    const signature = JSON.stringify([action,payload])
    if (request.current && request.current.signature !== signature) {
      setMessage('Retry the original request or reopen this section to check whether it was saved.')
      setPending(false)
      return
    }
    request.current ??= { signature, id: crypto.randomUUID() }
    try {
      const { error } = await createSupabaseBrowserClient().rpc(
        action === 'release' ? 'approve_team_profit_release' : 'attest_team_distribution_cash',
        { ...payload, p_id: request.current.id },
      )
      if (error) {
        if (['22023','22P02','23505','40001'].includes(error.code)) request.current = null
        throw error
      }
      request.current = null
      form.reset()
      onSaved()
    } catch (error) {
      setMessage((error as { message?: string }).message || 'Unable to confirm the request.')
    } finally {
      setPending(false)
    }
  }

  return <>
    <details>
      <summary>Approve reconciled booking profit</summary>
      <form className="mt-finance-entry" onSubmit={e => void submit(e, 'release')}>
        <fieldset className="mt-finance-fields" disabled={pending}>
          <label>Confirmed booking<select value={bookingId} onChange={e => setBookingId(e.target.value)} required>
            <option value="">Select booking</option>
            {bookings.filter(b => b.status === 'Confirmed').map(b =>
              <option value={b.id} key={b.id}>{b.reference} · {b.customer_name}</option>)}
          </select></label>
          <label>Additional booking reserves (₹)<input type="number" step="0.01" min="0"
            value={reserveText} onChange={e => setReserveText(e.target.value)} required /></label>
          <label>Reconciliation evidence reference<input name="evidence" maxLength={160} required /></label>
          {selected && <p>Reviewed cash available for allocation {money(candidate === null ? null : candidate / 100)}
            {selected.release.approval_status === 'stale' && ' · Ledger changed since approval'}</p>}
          {selected && candidate === null && <p>Confirm all customer collections, allocate supplier payments, and complete invoice, tax and expense reconciliation.</p>}
          <label><input type="checkbox" name="confirmed" required /> I verified the booking ledger and approve this amount for allocation.</label>
          <button type="submit" disabled={candidate === null}>Approve allocation</button>
        </fieldset>
      </form>
    </details>
    <details>
      <summary>Verify cleared company cash for payouts</summary>
      <form className="mt-finance-entry" onSubmit={e => void submit(e, 'cash')}>
        <fieldset className="mt-finance-fields" disabled={pending || corpus.historical_spend_pending || corpus.payout_reconciliation_pending}>
          <label>Cleared cash available for new payments (₹)<input type="number" name="cash" min="0" step="0.01" required /></label>
          <label>Unique bank reconciliation reference<input name="evidence" maxLength={160} required /></label>
          <label><input type="checkbox" name="confirmed" required /> I reviewed existing payouts and excluded outstanding liabilities and unrelated funds.</label>
          <button type="submit">Verify cleared cash</button>
        </fieldset>
      </form>
      {corpus.historical_spend_pending && <p>Historical payouts require mapping before new payments can be recorded.</p>}
      {corpus.payout_reconciliation_pending && <p>Prior payments require reconciliation against the updated ledger.</p>}
    </details>
    {message && <p role="alert">{message}</p>}
  </>
}
