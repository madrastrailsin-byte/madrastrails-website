'use client'

import { useCallback, useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import { createSupabaseBrowserClient } from '@/lib/supabase/browser'
import FinanceEntry from '@/app/team/FinanceEntry'
import type { PricingResult } from './pricingModel'
import styles from './PricingWorkspace.module.css'

type Payment = { id: string; payment_date: string; vendor_name: string; amount: number | string; net_amount: number | string; payment_mode: string; transaction_reference: string }
type Booking = { id: string; reference: string; customer_name: string }
type Request = { id: string; status: string; amount: string; date: string; supplier: string }
type Ledger = { booking: Booking | null; can_post: boolean; payments: Payment[]; requests: Request[] }
const money = (paise: number) => new Intl.NumberFormat('en-IN', {style: 'currency', currency: 'INR', minimumFractionDigits: 0, maximumFractionDigits: 0}).format(paise / 100)
const keyOf = (name: string) => name.trim().replace(/\s+/g, ' ').toLowerCase()

export default function SupplierPaymentWorkspace({result, primaryVendor}: {result?: PricingResult; primaryVendor: string}) {
  const {id} = useParams<{id: string}>()
  const [ledger, setLedger] = useState<Ledger | null>(null)
  const [error, setError] = useState('')
  const [adding, setAdding] = useState(false)
  const [version, setVersion] = useState(0)
  const refresh = useCallback(() => setVersion(v => v + 1), [])
  useEffect(() => {
    let active = true
    void (async () => {
      await Promise.resolve()
      if (!active) return
      const response = await createSupabaseBrowserClient().rpc('get_team_supplier_payments', {p_query_id: id})
      if (!active) return
      if (response.error || !Array.isArray(response.data?.payments) || !Array.isArray(response.data?.requests)) {
        setLedger(null); setError('Supplier ledger unavailable. Verify the database migration.'); return
      }
      setError(''); setLedger(response.data as Ledger)
    })().catch(() => { if (active) { setLedger(null); setError('Supplier ledger unavailable.') } })
    return () => {active = false}
  }, [id, version])
  useEffect(() => {
    window.addEventListener('team-finance-posted', refresh)
    return () => window.removeEventListener('team-finance-posted', refresh)
  }, [refresh])
  const groups = new Map<string, {name: string; payable: number | null; paid: number}>()
  const complete = !!result && result.selected.length > 0 && result.incompleteRows === 0 && result.supplierTotals.valid
  for (const cost of result?.selected ?? []) {
    const name = cost.supplierName?.trim() || (cost.category === 'land' ? primaryVendor.trim() : '') || 'Supplier not specified'
    const key = keyOf(name)
    const current = groups.get(key) ?? {name, payable: complete ? 0 : null, paid: 0}
    const amounts = result?.supplier.get(cost.id)
    current.payable = current.payable === null || !amounts?.valid ? null : current.payable + amounts.payable
    groups.set(key, current)
  }
  const supplierNames = [...new Set([
    ...[...groups.values()].map(g => g.name).filter(n => n !== 'Supplier not specified'),
    ...(ledger?.payments ?? []).map(payment => payment.vendor_name),
  ])]
  for (const payment of ledger?.payments ?? []) {
    const key = keyOf(payment.vendor_name)
    const current = groups.get(key) ?? {name: payment.vendor_name, payable: null, paid: 0}
    current.paid += Math.round(Number(payment.net_amount) * 100)
    groups.set(key, current)
  }
  const entries = [...groups.values()]
  const totalPaid = entries.reduce((sum,g) => sum + g.paid,0)
  const totalPayable = complete && entries.every(g => g.payable !== null) ? entries.reduce((sum,g) => sum + (g.payable ?? 0),0) : null
  const totalOutstanding = totalPayable !== null && ledger ? entries.reduce((sum,g) => sum + Math.max(0,(g.payable ?? 0)-g.paid),0) : null
  const pending = ledger?.requests.some(r => r.status === 'pending')
  useEffect(() => {
    if (!pending || adding) return
    const check = () => { if (!document.hidden) refresh() }
    const timer = window.setTimeout(check, 5000)
    window.addEventListener('focus', check)
    return () => { window.clearTimeout(timer); window.removeEventListener('focus', check) }
  }, [pending, adding, refresh, ledger])
  return <section className={styles.payments}>
    <h3>Supplier Payments</h3>
    <p className={styles.note}>Payable is based on this package option, not an invoice or confirmed obligation. Actual payments are booking-wide; do not add the same payment again for another option.</p>
    {error && <p role="alert">{error}</p>}

    <details className={styles.paymentHistory}>
      <summary>Supplier-wise breakdown</summary>
      <div className={styles.scroll}><table className={styles.paymentTable}>
      <thead><tr><th>Supplier</th><th>Estimated payable</th><th>Net paid</th><th>Estimated outstanding</th></tr></thead>
      <tbody>{entries.map(g => <tr key={keyOf(g.name)}><td>{g.name}</td><td>{g.payable === null ? '—' : money(g.payable)}</td><td>{ledger ? money(g.paid) : '—'}</td><td>{!ledger || g.payable === null ? '—' : g.paid > g.payable ? `Excess ${money(g.paid - g.payable)}` : money(g.payable-g.paid)}</td></tr>)}
      {!entries.length && <tr><td colSpan={4}>{ledger ? 'No supplier costs or payments available' : 'Loading supplier payments…'}</td></tr>}</tbody>
    </table></div>
    </details>
    <div className={styles.paymentFooter}>
      <button type="button" className={styles.button}
        disabled={!ledger?.booking || !!error || adding}
        onClick={() => setAdding(true)}>
        {ledger?.can_post ? '+ Add Payment' : '+ Request Payment'}
      </button>
      <button type="button" className={styles.button}
        onClick={refresh}>Refresh</button>
    </div>


    {adding && ledger?.booking && <FinanceEntry section="Payments" supplierNames={supplierNames} bookings={[ledger.booking]} requestOnly={!ledger.can_post} onClose={() => setAdding(false)} onSaved={() => {setAdding(false); if (!ledger.can_post) refresh()}} />}
    <dl className={styles.ledger}><div><dt>Total estimated payable</dt><dd>{totalPayable === null ? '—' : money(totalPayable)}</dd></div><div><dt>Total paid</dt><dd>{ledger ? money(totalPaid) : '—'}</dd></div><div className={styles.ledgerTotal}><dt>Estimated outstanding</dt><dd>{totalOutstanding === null ? '—' : money(totalOutstanding)}</dd></div></dl>
    {pending && <p role="status">Payment request awaiting approval. Do not enter it again.</p>}
    {ledger?.requests.map(r => <p key={r.id}>{r.date} · {r.supplier} · {money(Math.round(Number(r.amount) * 100))} · {r.status}</p>)}

    {!!ledger?.payments.length && <details className={styles.paymentHistory}><summary>Payment history</summary><div className={styles.scroll}><table className={styles.paymentTable}><thead><tr><th>Date</th><th>Supplier</th><th>Mode</th><th>Paid</th><th>Reference</th></tr></thead><tbody>{ledger.payments.map(p => <tr key={p.id}><td>{p.payment_date}</td><td>{p.vendor_name}</td><td>{p.payment_mode}</td><td>{money(Math.round(Number(p.amount)*100))}</td><td>{p.transaction_reference}</td></tr>)}</tbody></table></div></details>}
  </section>
}
