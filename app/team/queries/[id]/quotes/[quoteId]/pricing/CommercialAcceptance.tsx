'use client'

import { useEffect, useState } from 'react'
import { createSupabaseBrowserClient } from '@/lib/supabase/browser'
import styles from './PricingWorkspace.module.css'

type Entry = { id: string; agreed_paise: number; recorded_at: string }
const money = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: 0, maximumFractionDigits: 0}).format
const date = new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium', timeZone: 'Asia/Kolkata' }).format

export default function CommercialAcceptance({ queryId, quoteId, optionId, agreedPaise, beforeRecord }: {
  queryId: string
  quoteId?: string
  optionId?: string
  agreedPaise: number | null
  beforeRecord?: () => Promise<boolean>
}) {
  const [entry, setEntry] = useState<Entry | null>(null)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const confirmed = entry?.agreed_paise === agreedPaise

  useEffect(() => {
    if (!agreedPaise) return
    let active = true
    const db = createSupabaseBrowserClient()
    void (async () => {
      const records = db.from('team_commercial_acceptances')
        .select('id,agreed_paise,recorded_at').eq('query_id', queryId).eq('agreed_paise', agreedPaise)
      const filtered = quoteId && optionId ? records.eq('quote_id', quoteId).eq('option_id', optionId)
        : records.is('quote_id', null)
      const { data, error } = await filtered.order('recorded_at', { ascending: false }).limit(1).maybeSingle()
      if (!active) return
      if (error) setMessage('Unable to read booking confirmation.')
      else if (data) setEntry(data)
    })()
    return () => { active = false }
  }, [queryId, quoteId, optionId, agreedPaise])

  async function record() {
    if (!agreedPaise || confirmed || busy) return
    setBusy(true)
    setMessage('')
    try {
      if (beforeRecord && !(await beforeRecord())) throw new Error('Save the pricing draft before confirming the booking.')
      const response = await fetch('/api/team/commercial-acceptance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ queryId, quoteId, optionId, agreedPaise }),
      })
      const record = await response.json()
      if (!response.ok) throw new Error(record.error)
      setEntry(record)
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Unable to confirm the booking.')
    } finally {
      setBusy(false)
    }
  }

  return <section className={styles.commercialAcceptance} aria-label="Booking Confirmation">
    {confirmed && entry ? <p role="status">
      Booking confirmed · <strong>{money(entry.agreed_paise / 100)}</strong> · {date(new Date(entry.recorded_at))}
    </p> : <button type="button" className={styles.button} disabled={!agreedPaise || busy}
      onClick={() => void record()}>{busy ? 'Confirming…' : 'Confirm Booking'}</button>}
    {message && <p role="status" className={styles.note}>{message}</p>}
  </section>
}
