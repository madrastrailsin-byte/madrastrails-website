'use client'

import ReturnToDashboard from '@/app/team/ReturnToDashboard'
import { useEffect, useState } from 'react'
import { registeredBusiness as business } from '@/lib/team/registeredBusiness'
import styles from './receipt.module.css'

type Receipt = {
  revision?: number
  receipt_number: string
  issued_at: string
  booking_reference: string
  customer_name: string
  destination: string
  payer_name: string
  payment_date: string
  amount: number
  payment_mode: string
  received_into: string | null
  transaction_reference: string | null
  purpose: string | null
}

const small = [
  'Zero','One','Two','Three','Four','Five','Six',
  'Seven','Eight','Nine','Ten','Eleven','Twelve',
  'Thirteen','Fourteen','Fifteen','Sixteen',
  'Seventeen','Eighteen','Nineteen'
]

const tens = [
  '','','Twenty','Thirty','Forty','Fifty',
  'Sixty','Seventy','Eighty','Ninety'
]

function words(n: number): string {
  if (n < 20) return small[n]
  if (n < 100) return tens[Math.floor(n / 10)] +
    (n % 10 ? ' ' + words(n % 10) : '')

  const scales: [number,string][] = [
    [10000000,'Crore'], [100000,'Lakh'],
    [1000,'Thousand'], [100,'Hundred']
  ]

  for (const [value,label] of scales) {
    if (n >= value) return words(Math.floor(n / value)) +
      ' ' + label + (n % value ? ' ' + words(n % value) : '')
  }

  return ''
}

function amountWords(amount: number) {
  const paise = Math.round(Number(amount) * 100)
  return 'Rupees ' + words(Math.floor(paise / 100)) +
    (paise % 100 ? ' and ' + words(paise % 100) + ' Paise' : '') +
    ' Only'
}

function dateLabel(value: string) {
  return new Date(
    value.length === 10 ? value + 'T00:00:00+05:30' : value
  ).toLocaleDateString('en-IN', {
    day: '2-digit', month: 'long', year: 'numeric',
    timeZone: 'Asia/Kolkata'
  })
}

type Billing = { name:string|null; address:string|null; gstin:string|null }

export default function ReceiptClient({issued:receipt,billing}:{issued:Receipt; billing:Billing|null}) {
  const [shareStatus, setShareStatus] = useState('')
  useEffect(() => {
    document.title = `MadrasTrails_${receipt.receipt_number}_Payment_Receipt`
  }, [receipt.receipt_number])

  const amount = new Intl.NumberFormat('en-IN', {
    style: 'currency', currency: 'INR', minimumFractionDigits: 0, maximumFractionDigits: 2}).format(Number(receipt.amount))

  const details = [
    ['Customer name',receipt.customer_name],
    ['Booking Reference',receipt.booking_reference],
    ['Received From',receipt.payer_name],
    ['Payment Date',dateLabel(receipt.payment_date)],
    ['Destination',receipt.destination],
    ['Payment Purpose',receipt.purpose || 'Not recorded']
  ]

  const textLength = details.reduce((n, [, value]) => n + (value?.length ?? 0), 0)
    + (billing?.address?.length ?? 0) + (billing?.name?.length ?? 0)
    + (receipt.transaction_reference?.length ?? 0) + (receipt.received_into?.length ?? 0)

  return (
    <main className={styles.page}>
      <div className={styles.toolbar}>
        <ReturnToDashboard />
        <button onClick={() => {
          document.title = `MadrasTrails_${receipt.receipt_number}_Payment_Receipt`
          window.print()
        }}>Save as PDF</button>
        <button type="button" onClick={async () => {
          const title = 'MadrasTrails receipt ' + receipt.receipt_number
          const text = [title, 'Received ' + amount + ' from ' + receipt.payer_name,
            dateLabel(receipt.payment_date) + ' · ' + receipt.payment_mode,
            'Booking ' + receipt.booking_reference, receipt.purpose || '', 'Payment acknowledgement only. This is not a tax invoice.'].join('\n')
          try {
            if (navigator.share) await navigator.share({title, text})
            else {
              await navigator.clipboard.writeText(text)
              setShareStatus('Receipt details copied for sharing.')
            }
          } catch (error) {
            if (!(error instanceof DOMException && error.name === 'AbortError'))
              setShareStatus('Use Save as PDF to share this receipt.')
          }
        }}>Share receipt</button>
        {shareStatus && <span role="status">{shareStatus}</span>}
      </div>

      <article className={styles.sheet} data-dense={textLength > 650} data-extended={textLength > 1300}>
        <header className={styles.header}>
          <img src="/images/madrastrails-itinerary-logo.png"
            alt="MadrasTrails" />
          <div>
            <small>RECEIPT NO.</small>
            <strong>{receipt.receipt_number}</strong>
            {receipt.revision && <small>Corrected copy · Rev. {receipt.revision}</small>}
          </div>
        </header>

        <div className={styles.issuer}>
          <strong>{business.name} · {business.trade}</strong>
          <p>{business.address}</p>
          <p>GSTIN {business.gstin}</p>
        </div>

        <div className={styles.heading}>
          <small>PAYMENT ACKNOWLEDGEMENT</small>
          <h1>Payment Receipt</h1>
          <p>Issued on {dateLabel(receipt.issued_at)}</p>
        </div>

        <div className={styles.amount}>
          <small>AMOUNT RECEIVED</small>
          <strong>{amount}</strong>
          <p>{amountWords(Number(receipt.amount))}</p>
          <span>✓ Payment received</span>
        </div>

        <div className={styles.details}>
          {details.map(([label,value]) => (
            <div key={label}>
              <small>{label}</small>
              <p>{value}</p>
            </div>
          ))}
        </div>

        {billing && <section className={styles.billing}>
          <small>Billing entity</small>
          {billing.name && <strong>{billing.name}</strong>}
          {billing.address && <p>{billing.address}</p>}
          {billing.gstin && <p>GSTIN {billing.gstin}</p>}
        </section>}

        <section className={styles.transaction}>
          <h2>Transaction Details</h2>
          {[
            ['Payment mode',receipt.payment_mode],
            ['Received into',receipt.received_into || 'Unverified'],
            ['Transaction reference',receipt.transaction_reference || '—']
          ].map(([label,value]) => (
            <div key={label}>
              <span>{label}</span><strong>{value}</strong>
            </div>
          ))}
        </section>

        <div className={styles.thanks}>
          <h2>Thank you!</h2>
          <p>For choosing MadrasTrails.</p>
        </div>

        <div className={styles.disclaimer}>
          This is a computer-generated payment receipt and does
          not require a physical signature.
          <br />
          This acknowledgement is not a tax invoice.
        </div>

        <footer className={styles.footer}>
          <a href="https://www.madrastrails.in">www.madrastrails.in</a>
          <span> · </span>
          <a href="mailto:info@madrastrails.in">info@madrastrails.in</a>

          <div className={styles.socials}>
            <a href="https://www.instagram.com/madrastrails/">Instagram</a>
            <a href="https://www.facebook.com/MadrasTrails/">Facebook</a>
            <a href="https://www.linkedin.com/company/133444316">LinkedIn</a>
            <a href="https://www.youtube.com/@madrastrails">YouTube</a>
          </div>

          <small>BEYOND BOUNDARIES</small>
        </footer>
      </article>
    </main>
  )
}
