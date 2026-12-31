'use client'

import { useEffect, useState, useCallback, useRef } from 'react'
import { useParams } from 'next/navigation'
import { createSupabaseBrowserClient } from '@/lib/supabase/browser'
import { moneyInput, paise } from '@/lib/team/pricingFinance'
import { postedFinanceTotals, type PostedFinance } from '@/lib/team/postedFinance'
import FinanceEntry from '@/app/team/FinanceEntry'
import SupplierPaymentWorkspace from './SupplierPaymentWorkspace'
import CustomerCostSummary, { type CustomerCost } from './CustomerCostSummary'
import type { PricingResult } from './pricingModel'
import styles from './PricingWorkspace.module.css'

type Receipt = {
  id: string
  query_id: string
  payment_date: string
  payer_name: string
  amount: number | string
  payment_mode: string
  transaction_reference?: string
  receipt_snapshot?: { booking_reference?: string }
}

type Booking = {
  id: string
  reference: string
  customer_name: string
}

export default function CustomerPaymentWorkspace({ result, readOnly = false, compact = false, domestic = result?.tripType === 'domestic', customerCost, primaryVendor }: {
  result?: PricingResult; readOnly?: boolean; compact?: boolean; domestic?: boolean; customerCost?: CustomerCost | null; primaryVendor?: string
} = {}) {
  const { id } = useParams<{ id: string }>()
  const [posted, setPosted] = useState<PostedFinance | null>(null)
  const [rows, setRows] = useState<Receipt[]>([])
  const [booking, setBooking] = useState<Booking>()
  const [canPost, setCanPost] = useState(false)
  const [requests, setRequests] = useState<{id: string; status: string; amount: string; date: string}[]>([])
  const [adding, setAdding] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const generation = useRef<symbol | null>(null)
  const load = useCallback(async (background = false) => {
    const current = Symbol()
    generation.current = current
    if (readOnly) {
      setLoading(false)
      return
    }
    if (!background) {
      setCanPost(false)
      setBooking(undefined)
      setRequests([])
      setRows([])
      setPosted(null)
      setLoading(true)
    }
    setError('')
    try {
      const db = createSupabaseBrowserClient()
      const response = await db.rpc('get_team_customer_collections', { p_query_id: id })
      if (current !== generation.current) return
      if (response.error) throw response.error

      const data = response.data
      if (!Array.isArray(data?.collections) ||
          !Array.isArray(data?.bookings)) {
        throw new Error('Unexpected finance ledger response.')
      }

      setCanPost(data.can_post === true)
      setRequests(data.requests ?? [])
      setPosted(data.ledger ?? null)
      setRows(data.collections.filter(
        (row: Receipt) => row.query_id === id
      ))
      setBooking(data.bookings.find(
        (row: Booking) => row.id === id
      ))
    } catch {
      if (current === generation.current) {
        setRequests([])
        setRows([])
        setBooking(undefined)
        setPosted(null)
        setError('Unable to verify the collections ledger.')
      }
    } finally {
      if (current === generation.current) setLoading(false)
    }
  }, [id, readOnly])

  useEffect(() => {
    let active = true
    queueMicrotask(() => { if (active) void load() })
    return () => { active = false; generation.current = null }
  }, [load])

  const pending = requests.some(row => row.status === 'pending')
  useEffect(() => {
    if (!pending || adding || loading) return
    const refresh = () => { if (!document.hidden) void load(true) }
    const timer = window.setTimeout(refresh, 5000)
    window.addEventListener('focus', refresh)
    return () => { window.clearTimeout(timer); window.removeEventListener('focus', refresh) }
  }, [pending, adding, loading, load, requests])

  const money = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: 0, maximumFractionDigits: 0}).format
  const received = rows.reduce(
    (sum, row) => sum + Number(row.amount), 0
  )
  const totals = posted && postedFinanceTotals(posted)
  const balance = totals?.customerBalance ?? null
  const agreed = result?.fixedSale?.mode === 'gross' ? moneyInput(result.fixedSale.amount)
    : result?.ready && Number.isFinite(result.total) && result.total > 0
      ? paise(result.total) : 0
  const estimatedBalance = balance === null && totals && totals.netCollections !== null &&
    Number.isSafeInteger(agreed) && agreed > 0 ? Math.max(0, agreed - totals.netCollections) : null

  const addPayment = <div className={styles.paymentFooter}>
    <button type="button" className={styles.button}
      disabled={adding || loading || !!error || !booking || readOnly}
      onClick={() => setAdding(true)}>
      {canPost ? '+ Add Payment' : '+ Request Payment'}
    </button>
  </div>

  return <div className={compact ? undefined : styles.paymentGrid}>
    <section className={compact ? `${styles.payments} ${styles.compactCollections}` : styles.payments}>
      {compact ? <div className={styles.collectionsHeading}>
        <h3>Customer Collections</h3>
        {addPayment}
      </div> : <h3>Customer Collections</h3>}

      <details className={styles.paymentHistory}>
        <summary>Collection history</summary>
        <div className={styles.scroll}>
        <table className={styles.paymentTable}>
          <thead><tr>
            <th>Date</th>
            <th>Payment Mode</th>
            <th>Amount</th>
            <th>Reference No.</th>
          </tr></thead>
          <tbody>
            {rows.map(row => <tr key={row.id}>
              <td>{row.payment_date}</td>
              <td>{row.payment_mode}</td>
              <td>{money(Number(row.amount))}</td>
              <td>{row.transaction_reference || 'No reference · check before retrying'}</td>
            </tr>)}
            {!rows.length && <tr><td colSpan={4}>
              {loading ? 'Loading collections…' :
               error ? 'Collections unavailable' :
               readOnly ? 'Preview only' : 'No payments recorded'}
            </td></tr>}
          </tbody>
        </table>
      </div>
      </details>


      {error && <p role="alert">{error}</p>}
      {!compact && addPayment}

      {requests.map(request => <p key={request.id} role="status">
        Payment request · {request.date} · ₹{request.amount} · {request.status}
        {request.status==='pending'&&' · Awaiting admin approval. Do not enter this payment again.'}
        {request.status==='approved' && rows.some(row => row.id === request.id) &&
          <a className="underline" href={'/team/receipts/'+request.id}> View receipt</a>}
      </p>)}
      {adding && booking?.id === id && <FinanceEntry
        requestOnly={!canPost}
        section="Collections"
        prefixRupees={compact}
        omitCollectionTcs={domestic}
        hideCollectionTaxes={!result?.fixedSale}
        bookings={[booking]}
        onClose={() => setAdding(false)}
        onSaved={() => {
          setAdding(false)
          void load()
        }}
      />}

      <dl className={styles.ledger}>
        <div>
          <dt>Total Received</dt>
          <dd>{loading || error || readOnly ? '—' : money(received)}</dd>
        </div>
        <div className={styles.ledgerTotal}>
          <dt>{estimatedBalance === null ? 'Outstanding Against Agreed Price' : 'Outstanding against quotation (estimate)'}</dt>
          <dd>{loading || error || readOnly ? '—' : estimatedBalance !== null ? money(estimatedBalance / 100) : balance === null ? '—' :
            money(Math.max(0, balance) / 100)}</dd>
        </div>
        {!loading && !error && totals && <>
          {Number(posted?.refunded ?? 0) > 0 && <div><dt>Recorded Refunds</dt><dd>{money(Number(posted?.refunded ?? 0))}</dd></div>}
          {balance !== null && balance < 0 && <div><dt>Overpayment</dt><dd>{money(-balance / 100)}</dd></div>}
        </>}
      </dl>
    </section>
    {primaryVendor !== undefined && !readOnly && <SupplierPaymentWorkspace key={id} result={result} primaryVendor={primaryVendor} />}
    {customerCost !== undefined && <CustomerCostSummary cost={customerCost}
      received={loading || error || readOnly ? null : received}
      outstanding={loading || error || readOnly || !customerCost || totals?.netCollections == null
        ? null : Math.max(0, paise(customerCost.payable) - totals.netCollections) / 100} />}
  </div>
}
