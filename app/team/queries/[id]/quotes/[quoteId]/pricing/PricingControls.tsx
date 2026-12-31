import { useState } from 'react'
import styles from './PricingWorkspace.module.css'

const formatRupees = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: 0, maximumFractionDigits: 0}).format

export function Check({ name, label, checked, onChange }: {
  name?: string; label?: string; checked: boolean; onChange: (checked: boolean) => void
}) {
  const box = <input className={styles.check} type="checkbox" aria-label={name} checked={checked}
    onChange={event => onChange(event.target.checked)} />
  return label ? <label className={styles.checkLabel}>{box}{label}</label> : box
}

export function Field({ label, name, value, onChange, numeric = false, currency = false, formatCurrency = false, placeholder }: {
  label?: string; name?: string; value: string; onChange: (value: string) => void; numeric?: boolean; currency?: boolean; formatCurrency?: boolean; placeholder?: string
}) {
  const [editing, setEditing] = useState(false)
  const decimal = numeric || currency
  const formatted = currency && formatCurrency && !editing && value !== '' && Number.isFinite(Number(value))
  const clean = (text: string) => currency ? text.replace(/[₹,\s]/g, '') : text
  const input = <input className={styles.control} aria-label={name} inputMode={decimal ? 'decimal' : undefined}
    value={formatted ? formatRupees(Number(value)) : value} placeholder={placeholder}
    onFocus={formatCurrency ? () => setEditing(true) : undefined}
    onChange={event => {
      const next = clean(event.target.value)
      if (!decimal || /^\d*(?:\.\d{0,2})?$/.test(next)) onChange(next)
    }}
    onBlur={event => {
      if (formatCurrency) setEditing(false)
      const next = clean(event.target.value)
      if (decimal && next.endsWith('.')) onChange(next.slice(0, -1))
      else if (decimal && next.startsWith('.')) onChange(`0${next}`)
    }} />
  const control = currency ? <span className={formatted ? `${styles.rupeeField} ${styles.rupeeFormatted}` : styles.rupeeField}>
    {!formatted && <span aria-hidden="true">₹</span>}{input}
  </span> : input
  return label ? <label className={styles.field}>{label}{control}</label> : control
}
