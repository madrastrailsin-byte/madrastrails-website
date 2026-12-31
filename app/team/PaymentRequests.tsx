'use client'
import {payerLabel} from '@/lib/team/recipient'

import { useCallback, useEffect, useRef, useState } from 'react'
import { createSupabaseBrowserClient } from '../../lib/supabase/browser'

type Payment = {
  id: string
  booking: string
  customer: string
  requester: string
  current_owner: boolean
  kind?: string
  body: Record<string, string>
}

export default function PaymentRequests() {
  const revision = useRef(0)
  const [items, setItems] = useState<Payment[]>([])
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [page, setPage] = useState(1)
  const [message, setMessage] = useState('')
  const load = useCallback(async () => {
    const current = ++revision.current
    try {
      const result = await createSupabaseBrowserClient().rpc('pending_team_payments')
      if (revision.current !== current) return
      if (result.error || !Array.isArray(result.data)) throw new Error()
      setItems(result.data)
    } catch {
      if (revision.current !== current) return
      setItems([])
      setMessage('Unable to load payment requests. Reopen Approvals.')
    } finally { setLoading(false) }
  }, [])
  useEffect(() => {
    let active = true
    queueMicrotask(() => { if (active) void load() })
    const refresh = () => { if (!document.hidden) void load() }
    window.addEventListener('focus', refresh)
    return () => { active = false; window.removeEventListener('focus', refresh) }
  }, [load])
  async function decide(item: Payment, approve: boolean) {
    if (busy) return
    setBusy(true)
    setMessage(approve ? 'Approving…' : 'Rejecting…')
    try {
      const result = await createSupabaseBrowserClient().rpc('decide_team_payment', {
        p_id: item.id, p_approve: approve,
      })
      if (result.error || result.data !== (approve ? 'approved' : 'rejected')) throw new Error()
      revision.current++
      setItems(rows => rows.filter(row => row.id !== item.id))
      setMessage(approve ? 'Payment posted.' : 'Payment request rejected.')
      if (approve) window.dispatchEvent(new Event('team-finance-posted'))
    } catch {
      void load()
      setMessage('Decision unconfirmed. Check ownership, payment reference and register before retrying.')
    } finally {
      setBusy(false)
    }
  }
  if (loading) return <p role="status">Loading approvals…</p>
  const suppliers = items.filter(item => item.kind === "vendor_payment").length

  const money = (amount: string) =>
    new Intl.NumberFormat('en-IN', {
      style: 'currency', currency: 'INR',
      maximumFractionDigits: 2
    }).format(Number(amount))

  const ordered = [...items].sort((a, b) =>
    b.body.date.localeCompare(a.body.date))
  const pages = Math.max(1, Math.ceil(ordered.length / 12))
  const current = Math.min(page, pages)

  return <section aria-label="Payment requests" className="space-y-4">
    <h3>{items.length} pending · {items.length - suppliers} collections · {suppliers} supplier payments</h3>
    {message && <p role="status">{message}</p>}

    <div className="overflow-x-auto rounded-xl border">
      <table className="w-full text-left text-sm">
        <thead className="bg-black/5">
          <tr>
            {['Date / Booking', 'Customer / Type', 'Payment Details',
              'Amount', 'Requested By', 'Actions'].map(h =>
              <th key={h} className="px-3 py-3">{h}</th>)}
          </tr>
        </thead>
        <tbody>
          {ordered.slice((current-1)*12,current*12).map(item =>
            <tr key={item.id} className="border-t align-middle">
              <td className="p-3 whitespace-nowrap">
                {item.body.date}
                <p className="opacity-60">{item.booking}</p>
              </td>
              <td className="p-3">
                <strong>{item.customer}</strong>
                <p>{item.kind === 'vendor_payment'
                  ? 'Supplier payment' : 'Customer collection'}</p>
              </td>
              <td className="p-3">
                <p>{item.kind === 'vendor_payment'
                  ? item.body.party
                  : payerLabel(item.body.party,item.body.payer_type)}</p>
                <p>{item.body.mode} · {item.body.account}</p>
                <p className="opacity-70">Ref: {item.body.reference}</p>
                <p>{item.body.purpose}</p>
                <p className="opacity-70">
                  {item.kind === 'vendor_payment'
                    ? 'Invoice: ' + (item.body.invoice || '—')
                    : 'GST ' + money(item.body.gst || '0') +
                      ' · TCS ' + money(item.body.tcs || '0')}
                </p>
              </td>
              <td className="p-3 font-semibold whitespace-nowrap">
                {money(item.body.amount)}
              </td>
              <td className="p-3">{item.requester}</td>
              <td className="p-3">
                <div className="flex gap-2">
                  <button type="button"
                    disabled={busy || !item.current_owner}
                    onClick={() => void decide(item,true)}
                    className="rounded bg-emerald-800 px-3 py-2 text-white">
                    Approve
                  </button>
                  <button type="button" disabled={busy}
                    onClick={() => void decide(item,false)}
                    className="rounded border px-3 py-2 text-red-800">
                    Reject
                  </button>
                </div>
                {!item.current_owner &&
                  <small>Ownership changed. Resubmission required.</small>}
              </td>
            </tr>)}
          {!items.length && <tr><td colSpan={6} className="p-4">
            No pending approvals.
          </td></tr>}
        </tbody>
      </table>
    </div>

    <nav className="flex items-center justify-center gap-4 text-sm">
      <span>{items.length} requests</span>
      <button disabled={current===1}
        onClick={()=>setPage(current-1)}>‹ Prev</button>
      <span>{current} / {pages}</span>
      <button disabled={current===pages}
        onClick={()=>setPage(current+1)}>Next ›</button>
    </nav>
  </section>
}
