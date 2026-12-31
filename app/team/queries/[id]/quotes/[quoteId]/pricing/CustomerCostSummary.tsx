'use client'

import { useState } from 'react'
import styles from './PricingWorkspace.module.css'

export type CustomerCost = {
  travellers: number
  beforeTax: number
  gst: number
  tcs?: number
  payable: number
  estimated: boolean
}

const format = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: 0, maximumFractionDigits: 0}).format

export default function CustomerCostSummary({ cost, received = null, outstanding = null }: {
  cost: CustomerCost | null
  received?: number | null
  outstanding?: number | null
}) {
  const [feedback, setFeedback] = useState('')
  const amount = (value: number | null) => value === null ? 'Unavailable' : format(value)
  const rows: Array<[string, string]> = cost ? [
    ['Cost per person (including tax)', cost.travellers > 0 ? format(cost.payable / cost.travellers) : 'Unavailable'],
    ['Number of travellers', String(cost.travellers)],
    ['Total package cost before tax', format(cost.beforeTax)],
    [cost.estimated ? 'Estimated GST' : 'GST', format(cost.gst)],
    ...(cost.tcs !== undefined ? [[cost.estimated ? 'Estimated TCS' : 'TCS', format(cost.tcs)] as [string, string]] : []),
    ['Final package payable', format(cost.payable)],
    ['Amount received', amount(received)],
    ['Outstanding balance', amount(outstanding)],
  ] : []

  async function copy() {
    try {
      await navigator.clipboard.writeText(['MadrasTrails · Cost Summary',
        ...rows.map(([label, amount]) => `${label}: ${amount}`)].join('\n'))
      setFeedback('Cost summary copied.')
    } catch {
      setFeedback('Clipboard access is unavailable. Select the cost summary to copy it.')
    }
  }

  return <section className={styles.customerCostSummary} aria-label="Customer Cost Summary">
    <div className={styles.costSummaryHeading}>
      <div><p>MadrasTrails</p><h3>Cost Summary</h3></div>
      <button type="button" className={styles.button} onClick={() => void copy()} disabled={!cost}>Copy Cost Summary</button>
    </div>
    {cost ? <dl className={styles.costSummaryAmounts}>
      {rows.map(([label, amount]) => <div key={label} className={label === 'Final package payable' ? styles.costSummaryPayable : undefined}>
        <dt>{label}</dt><dd>{amount}</dd>
      </div>)}
    </dl> : <p>Complete the agreed price and tax assessment to prepare the customer summary.</p>}
    {feedback && <p className={styles.note} role="status">{feedback}</p>}
  </section>
}
