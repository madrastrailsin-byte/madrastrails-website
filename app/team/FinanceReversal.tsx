'use client'

import { useState, type FormEvent } from 'react'
import { createSupabaseBrowserClient } from '@/lib/supabase/browser'

export default function FinanceReversal({ id, kind, onSaved }: {
  id: string
  kind: 'collection' | 'vendor_payment' | 'entry' | 'event'
  onSaved: () => void
}) {
  const [pending, setPending] = useState(false)
  const [message, setMessage] = useState('')
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pending) return
    const reason = String(new FormData(event.currentTarget).get('reason') ?? '').trim()
    if (!reason) return
    setPending(true)
    setMessage('')
    try {
      const db = createSupabaseBrowserClient()
      const result = kind === 'event'
        ? await db.rpc('reverse_team_posted_finance_event', { p_id: id, p_reason: reason })
        : await db.rpc('reverse_team_financial_transaction', { p_kind: kind, p_id: id, p_reason: reason })
      if (result.error) throw result.error
      onSaved()
    } catch (error) {
      setMessage((error as { message?: string })?.message || 'Unable to record the reversal.')
    } finally {
      setPending(false)
    }
  }
  return <details>
    <summary>Reverse</summary>
    <form onSubmit={submit}>
      <label>Reason <input name="reason" required maxLength={500} disabled={pending} /></label>
      <button type="submit" disabled={pending}>Record reversal</button>
      {message && <p role="alert">{message}</p>}
    </form>
  </details>
}
