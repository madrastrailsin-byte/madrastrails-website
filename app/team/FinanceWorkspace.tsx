'use client'
import {payerLabel} from '@/lib/team/recipient'

import { useEffect, useState } from 'react'
import { createSupabaseBrowserClient } from '../../lib/supabase/browser'
import { financeReadError } from './financeReadError'
import { inr, type AgreedRow } from './useDashboardFinance'
import { displayCustomerName } from './displayCustomerName'
import { FileText } from 'lucide-react'

import FinanceEntry from './FinanceEntry'
import FinanceReversal from './FinanceReversal'
import PostedFinanceRegister, { type FinancePostingEvent } from './PostedFinanceRegister'
import { postedFinanceTotals } from '@/lib/team/postedFinance'
import type { PostedFinance } from '@/lib/team/postedFinance'
import type { CorpusPosition } from '@/lib/team/profitRelease'
import type { ReviewBooking } from './ProfitReleaseControls'
import ClientTaxInvoices from './ClientTaxInvoices'
import SupplierDocuments from './SupplierDocuments'
import ProfitDistributions, { type Allocation, type FinancialEntry } from './ProfitDistributions'
import styles from './DashboardGlass.module.css'

type Row = Record<string, unknown> & {
  id: string; query_id: string; reference: string; customer_name: string; status: string; is_test: boolean;
  booking_date: string | null; is_personal: boolean; customer_balance: number | null;
  received: number; refunded: number | null; payment_date: string; amount: number;
  payer_name: string; payer_type?:string|null; vendor_name: string; payment_mode: string; transaction_reference: string;
  received_into?: string; paid_from?: string; payment_reference?: string; purpose?: string;
  reversed?: boolean; receipt_number?: string; receipt_snapshot?: { booking_reference?: string };
  ledger?: PostedFinance; release?: ReviewBooking['release']; tcs_cash?: ReviewBooking['tcs_cash'];
  document_reference: string; booking_reference: string; snapshot?: Row;
  query?: Row; booking?: { query?: Row };
}


function PeriodDropdown({ label, value, options, onChange }: {
  label: string
  value: string
  options: { label: string; value: string }[]
  onChange: (value: string) => void
}) {
  return <details className={styles.periodDropdown}
    onBlur={e => {
      if (!e.currentTarget.contains(e.relatedTarget))
        e.currentTarget.open = false
    }}
    onKeyDown={e => {
      if (e.key === 'Escape') e.currentTarget.open = false
    }}>
    <summary aria-label={label}>
      {options.find(o => o.value === value)?.label ?? label}
    </summary>
    <div className={styles.periodMenu}>
      {options.map(option =>
        <button key={option.value} type="button"
          aria-pressed={value === option.value}
          onClick={e => {
            onChange(option.value)
            const menu = e.currentTarget.closest('details')
            if (menu) menu.open = false
          }}>
          {option.label}
        </button>
      )}
    </div>
  </details>
}

export default function FinanceWorkspace({ section }: { section: string }) {
  return <FinanceRegister section={section} />
}

type RegisterTransaction = { id: string; kind: 'collection' | 'vendor_payment' | 'entry'; reversed: boolean }

function FinanceRegister({ section }: { section: string }) {
  const [data, setData] = useState<{
    bookings: Row[]
    collections: Row[]
    payments: Row[]
    queries: Row[]
    allocations: Allocation[]
    entries: FinancialEntry[]
    events?: FinancePostingEvent[]
    corpus?: CorpusPosition
  } | null>(null)

  const [invoiceBooking,setInvoiceBooking] = useState<{id:string;reference:string;customer:string}|null>(null)
  const [registerOnly, setRegisterOnly] = useState(false)
  const [agreedAccounts, setAgreedAccounts] = useState<AgreedRow[]>([])
  const [auditDocs, setAuditDocs] = useState<Pick<Row,'id'|'document_reference'|'booking_reference'|'snapshot'>[]>([])
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [collectionTab, setCollectionTab] = useState<'collections' | 'refunds'>('collections')
  const refundTab = section === 'Collections' && collectionTab === 'refunds'
  const [paymentTab, setPaymentTab] = useState<'payments' | 'obligations'>('payments')
  const isTransactionRegister = section === 'Collections' || section === 'Payments'
  const obligationsTab = section === 'Payments' && paymentTab === 'obligations'
  const [selectedTransaction, setSelectedTransaction] = useState<{ transaction?: RegisterTransaction; row: string[] } | null>(null)
  const [fromMonth, setFromMonth] = useState('')
  const [fromYear, setFromYear] = useState('')
  const [toMonth, setToMonth] = useState('')
  const [toYear, setToYear] = useState('')
  const from = fromYear && fromMonth ? `${fromYear}-${fromMonth}` : ''
  const to = toYear && toMonth ? `${toYear}-${toMonth}` : ''
  const monthNames = Array.from({ length: 12 }, (_, i) =>
    new Date(2000, i, 1).toLocaleString('en-IN', { month: 'long' }))
  const years = Array.from({ length: 21 }, (_, i) => String(2026 + i))
  const clearPeriod = () => {
    setFromMonth('')
    setFromYear('')
    setToMonth('')
    setToYear('')
  }
  const [error, setError] = useState('')
  const [entrySection, setEntrySection] = useState<string | null>(null)
  const [reload, setReload] = useState(0)
  const [savedMessage, setSavedMessage] = useState('')

  useEffect(() => {
    const db = createSupabaseBrowserClient()
    let active = true

    async function load() {
      setError('')
      const [result, agreedResult, audit] = await Promise.all([
        db.rpc('get_team_finance_workspace'),
        section === 'Client Accounts' ? db.rpc('get_team_agreed_financial_summary') : Promise.resolve(null),
        section === 'Collections' || section === 'Payments'
          ? db.from('team_audit_documents').select('id, document_reference, booking_reference, snapshot')
          : null,
      ])
      if (active && audit && !audit.error) setAuditDocs(audit.data ?? [])
      if (active) setAgreedAccounts(agreedResult && !agreedResult.error && Array.isArray(agreedResult.data) ? agreedResult.data as AgreedRow[] : [])
      if (!active) return
      if ((section === 'Collections' || section === 'Payments') && result.error?.code === 'PGRST202') {
        const isCollection = section === 'Collections'
        const table = isCollection ? 'team_collections' : 'team_payments'
        const queryColumns = 'id,reference,customer_name,status,is_test'
        const relationship = isCollection
          ? 'query:team_queries!inner(' + queryColumns + ')'
          : 'booking:team_booking_finance!inner(query:team_queries!inner(' + queryColumns + '))'
        const testFlag = isCollection ? 'query.is_test' : 'booking.query.is_test'
        const records: Row[] = []
        // Read the existing register under the signed-in administrator's RLS policy.
        const batchSize = 500
        for (let offset = 0; active; offset += batchSize) {
          const response = await db.from(table)
            .select('*, ' + relationship)
            .eq(testFlag, false)
            .order('id')
            .range(offset, offset + batchSize - 1)
          if (!active) return
          if (response.error || !response.data) {
            setError(financeReadError(response.error))
            return
          }
          records.push(...(response.data as unknown as Row[]))
          if (response.data.length < batchSize) break
        }
        const queries = new Map()
        for (const record of records) {
          const query = isCollection ? record.query : record.booking?.query
          if (query) queries.set(query.id, query)
        }
        const visibleRecords = records.filter(record => queries.has(record.query_id))
        setRegisterOnly(true)
        setData({
          collections: isCollection ? visibleRecords : [],
          bookings: [],
          payments: isCollection ? [] : visibleRecords,
          queries: Array.from(queries.values()),
          allocations: [],
          entries: [],
        })
        return
      }
      if (result.error || !result.data) {
        setError(financeReadError(result.error))
        return
      }
      setRegisterOnly(false)
      setData(result.data)

    }

    void Promise.resolve().then(() => { if (active) return load() }).catch(() => {
      if (active) setError(financeReadError())
    })

    return () => { active = false }
  }, [reload, section])

  useEffect(() => {
    const timer = window.setTimeout(() => setPage(1), 0)
    return () => window.clearTimeout(timer)
  }, [search, fromMonth, fromYear, toMonth, toYear, section, collectionTab, paymentTab])

  if (error) return <p role="alert">{error}</p>
  if (!data) return <p>Loading financial records…</p>

  const queryMap = new Map(data.queries.map(q => [q.id,q]))
  const bookings = data.bookings.filter(b => queryMap.has(b.query_id))
  const ids = new Set(bookings.map(b => b.query_id))
  const collections = section === 'Collections' ? data.collections : data.collections.filter(c => ids.has(c.query_id))
  const payments = data.payments.filter(p => registerOnly ? queryMap.has(p.query_id) : ids.has(p.query_id))

  const ref = (id: string) => queryMap.get(id)?.reference ?? '—'
  const client = (id: string) => displayCustomerName(queryMap.get(id)?.customer_name ?? '—')

  const reloadPosted = () => {
    setReload(value => value + 1)
    window.dispatchEvent(new Event('team-finance-posted'))
  }

  const money = (n: unknown) =>
    n == null ? 'Pending' : inr(Number(n))

  const sum = (rows: Row[], field: string) =>
    rows.reduce((n,r) => n + Number(r[field] ?? 0), 0)

  const date = (v: string) =>
    new Date(v + 'T00:00:00').toLocaleDateString('en-IN', {
      day: '2-digit', month: 'short', year: 'numeric'
    })

  const period = (v: string | null) => {
    if (!from && !to) return true
    return Boolean(v && (!from || v.slice(0, 7) >= from) && (!to || v.slice(0, 7) <= to))
  }

  const displayReference = (value: string | null | undefined) =>
    !value || value.startsWith('INTERNAL-CASH-') ? '—' : value

  const tax = (rows: Row[], field: string) =>
    rows.some(r => r[field] == null)
      ? 'Pending' : money(sum(rows,field))

  let headers: string[] = []
  let rows: string[][] = []

  if (section === 'Client Accounts') {
    headers = [
      'Booking ID','Client','Total Payable',
      'Received','Outstanding','Overpayment','Status'
    ]

    rows = bookings.filter(b => period(b.booking_date)).map(b => {
      const received = Number(b.received) - Number(b.refunded ?? 0)

      // Use the recorded historical agreed amount when no formal payable exists.
      const historical = agreedAccounts.find(row => row.booking_reference === ref(b.query_id))
      const payable = b.customer_payable == null
        ? historical ? Number(historical.agreed_paise) / 100 : null
        : Number(b.customer_payable)
      const balance = payable === null ? null : Math.round((payable - received) * 100) / 100

      return [
        ref(b.query_id),client(b.query_id),
        money(payable),money(received),money(balance === null ? null : Math.max(0,balance)),
        money(balance === null ? null : Math.max(0,-balance)),
        balance == null ? 'Pending' :
        balance === 0 ? 'Settled' :
        balance < 0 ? 'Overpaid' : 'Outstanding'
      ]
    })
  }

  if (section === 'Collections') {
    headers = refundTab
      ? ['Date','Booking ID','Recipient','Amount','Refund Reference','Transaction Ref.']
      : ['Date','Booking ID','Payer','Amount','Mode','Received Into','Transaction Ref.','Purpose']

    if (!refundTab) rows = collections.filter(c => period(c.payment_date)).map(c => [
      date(c.payment_date),queryMap.get(c.query_id)?.reference ?? c.receipt_snapshot?.booking_reference ?? '—',c.payer_type?payerLabel(c.payer_name,c.payer_type):displayCustomerName(c.payer_name),
      money(c.amount),c.payment_mode,
      c.received_into ?? 'Unverified',
      displayReference(c.transaction_reference), c.purpose || '—'
    ])
  }

  if (section === 'Payments') {
    headers = [
      'Date','Payment Reference','Booking ID','Supplier','Purpose',
      'Amount','Mode','Paid From','Transaction Ref.'
    ]

    rows = payments.filter(p => period(p.payment_date)).map(p => [
      date(p.payment_date),p.payment_reference ?? '—',ref(p.query_id),p.vendor_name,
      p.purpose ?? '—',money(p.amount),p.payment_mode,
      p.paid_from ?? 'Unverified',
      displayReference(p.transaction_reference)
    ])
  }

  if (section === 'Tax Ledger') {
    headers = [
      'Booking ID','Client','GST Collected','TCS Collected','GST Assessed','TCS Assessed',
      'GST Outstanding','TCS Outstanding','Eligible Supplier ITC','Remaining ITC'
    ]
    const display = (paise: number | null) => money(paise === null ? null : paise / 100)
    rows = bookings.filter(b => period(b.booking_date)).map(b => {
      const c = collections.filter(row => row.query_id === b.query_id && !row.reversed)
      const ledger = b.ledger
      const totals = ledger ? postedFinanceTotals(ledger) : null
      return [
        ref(b.query_id),client(b.query_id),tax(c,'gst_collected'),tax(c,'tcs_collected'),
        money(ledger?.gst_assessed),money(ledger?.tcs_assessed),
        display(totals?.gstOutstanding ?? null),display(totals?.tcsOutstanding ?? null),
        money(ledger?.gst_itc_eligible),display(totals?.itcAvailable ?? null),
      ]
    })
  }

  if (section === 'Profit Sharing') {
    headers = [
      'Booking ID','Client','Projected Profit','Reconciled Distributable Cash','Recorded Distributions',
      'Approval','Company 40%','Gideon 20%','Sree 20%','Subi 20%'
    ]

    rows = bookings.filter(b =>
      !b.is_personal &&
      period(b.booking_date) &&
      queryMap.get(b.query_id)?.status === 'Confirmed'
    ).map(b => {
      const release = b.release as ReviewBooking['release'] | undefined
      return [
        ref(b.query_id),client(b.query_id),money(release?.projected_profit),
        money(release?.actual_distributable),money(release?.distributed),
        release?.approval_status === 'approved' ? 'Approved' :
          release?.approval_status === 'stale' ? 'Ledger changed · review required' : 'Pending reconciliation',
        ...['Company Corpus','Gideon','Sree','Subi'].map(recipient =>
          money(release?.payouts.find(row => row.recipient === recipient)?.allocated)),
      ]
    })
  }

  const receiptRows = section === 'Collections' && !refundTab
    ? collections.filter(c => period(c.payment_date))
    : []

  const paymentRows = section === 'Payments'
    ? payments.filter(p => period(p.payment_date))
    : []

  const documentRows: Array<{
    row: string[]; date: string; href: string; action: string
    transaction?: RegisterTransaction
  }> = rows.map((row, index) => ({
    ...((receiptRows[index] || paymentRows[index]) ? { transaction: {
      id: (receiptRows[index] ?? paymentRows[index]).id,
      kind: receiptRows[index] ? 'collection' as const : 'vendor_payment' as const,
      reversed: Boolean((receiptRows[index] ?? paymentRows[index]).reversed),
    }} : {}),
    row,
    date: receiptRows[index]?.payment_date ?? paymentRows[index]?.payment_date ?? '',
    href: receiptRows[index] && (!receiptRows[index].reversed || receiptRows[index].receipt_number)
      ? `/team/receipts/${encodeURIComponent(receiptRows[index].id)}`
      : '',
    action: receiptRows[index]?.receipt_number ? 'View Receipt' : 'Generate Receipt'
  }))

  if (section === 'Client Accounts') headers.push('Invoice')
  if (section === 'Collections') headers.push(refundTab ? 'Voucher' : 'Receipt')
  if (section === 'Payments') headers.push('Voucher')

  if (refundTab) {
    for (const entry of data.entries) {
      if (entry.kind !== 'customer_refund' || !period(entry.transaction_date)) continue
      const doc = auditDocs.find(d => d.id === entry.id)
      const bookingRef = doc?.booking_reference ??
        ('query_id' in entry && typeof entry.query_id === 'string' ? ref(entry.query_id) : '—')
      documentRows.push({
        row: [date(entry.transaction_date), bookingRef, String(entry.counterparty ?? '—'),
          money(entry.amount), String(entry.reference ?? '—'), displayReference(entry.transaction_reference)],
        date: entry.transaction_date,
        href: doc ? `/team/audit-documents/${encodeURIComponent(doc.id)}` : '',
        action: 'View Voucher',
        transaction: { id: entry.id, kind: 'entry', reversed: Boolean(entry.reversed) },
      })
    }
  }

  for (const doc of auditDocs) {
    const d = doc.snapshot
    if (!d || !period(d.payment_date)) continue

    const href = `/team/audit-documents/${encodeURIComponent(doc.id)}`

    if (section === 'Collections' && !refundTab && doc.document_reference.startsWith('MT-RCPT-')) {
      if (receiptRows.some(c => c.transaction_reference === d.transaction_reference)) continue
      documentRows.push({
        row: [
          date(d.payment_date), doc.booking_reference, displayCustomerName(d.payer_name),
          money(d.amount), d.payment_mode,
          d.received_into ?? 'Unverified', displayReference(d.transaction_reference), d.purpose ?? '—'
        ],
        date: d.payment_date, href, action: 'View Receipt'
      })
    }

    if (section === 'Payments' && doc.document_reference.startsWith('MT-VP-')) {
      const existing = paymentRows.findIndex(p =>
        p.transaction_reference === d.transaction_reference &&
        Number(p.amount) === Number(d.amount)
      )
      if (existing >= 0) {
        documentRows[existing].href = href
        documentRows[existing].action = 'View Voucher'
        documentRows[existing].row[1] = doc.document_reference
        continue
      }

      documentRows.push({
        row: [
          date(d.payment_date), doc.document_reference,
          doc.booking_reference, d.customer_name,
          d.purpose ?? '—', money(d.amount),
          d.payment_mode, d.received_into ?? 'Unverified',
          displayReference(d.transaction_reference)
        ],
        date: d.payment_date, href, action: 'View Voucher'
      })
    }
  }

  const visible = documentRows
    .sort((a,b) => b.date.localeCompare(a.date))
    .filter(({ row }) =>
      row.join(' ').toLowerCase().includes(search.toLowerCase())
    )

  const pageSize = 12
  const pageCount = Math.max(1, Math.ceil(visible.length / pageSize))
  const currentPage = Math.min(page, pageCount)
  const pageRows = visible.slice((currentPage - 1) * pageSize, currentPage * pageSize)
  // Keep full rows for searching and transaction details; show only essential columns.
  const showColumn = (index: number) => section === 'Tax Ledger'
    ? [0, 1, 2, 3, 10, 11].includes(index)
    : section === 'Payments'
    ? [0, 2, 3, 4, 5, 6, 9].includes(index)
    : section !== 'Collections' || (refundTab ? index !== 5 : index !== 5 && index !== 6)
  if (section === 'Tax Ledger') {
    headers.push('Outstanding Tax', '')
    for (const item of documentRows) {
      const booking = bookings.find(b => ref(b.query_id) === item.row[0])
      const totals = booking?.ledger ? postedFinanceTotals(booking.ledger) : null
      const gst = totals?.gstOutstanding
      const tcs = totals?.tcsOutstanding
      item.row.push(gst == null || tcs == null
        ? 'Unverified' : money((gst + tcs) / 100))
    }
  }
  const tableHeaders = headers.filter((_, index) => showColumn(index))

  return (
    <section className={styles.financeWorkspace} data-transaction-register={["Collections", "Payments"].includes(section) ? "true" : undefined} data-payment-workspace={['Payments', 'Collections', 'Client Accounts', 'Tax Ledger'].includes(section) ? 'true' : undefined} data-unified-accounts={['Client Accounts', 'Tax Ledger'].includes(section) ? 'true' : undefined} data-collection-register={isTransactionRegister ? 'true' : undefined}>

      {registerOnly && <p role="status">Showing saved transactions in read-only mode. Reconciliation and new entries require the finance workspace.</p>}
      <div className={styles.financeToolbar}>
      {section === 'Collections' && <nav className={styles.collectionTabs} aria-label="Collections registers">
        {(['collections', 'refunds'] as const).map(tab => (
          <button key={tab} type="button" aria-pressed={collectionTab === tab}
            disabled={entrySection !== null}
            onClick={() => { setCollectionTab(tab); setPage(1); setSearch(''); setSavedMessage('') }}>
            {tab === 'collections' ? 'Customer Collections' : 'Customer Refunds'}
          </button>
        ))}
      </nav>}
      {section === 'Payments' && <nav className={styles.collectionTabs} aria-label="Payments registers">
        {(['payments', 'obligations'] as const).map(tab => (
          <button key={tab} type="button" aria-pressed={paymentTab === tab}
            disabled={entrySection !== null || (tab === 'obligations' && !data.events)}
            onClick={() => { setPaymentTab(tab); setPage(1); setSearch(''); setSavedMessage(''); setSelectedTransaction(null) }}>
            {tab === 'payments' ? 'Supplier Payments' : 'Supplier Obligations'}
          </button>
        ))}
      </nav>}

      {!obligationsTab && <>
        {['Collections', 'Payments'].includes(section) && !refundTab && !registerOnly && data.queries.length > 0 && (
          <button type="button" onClick={() => {
            setSavedMessage('')
            setEntrySection(section)
          }}>
            + {section === 'Collections' ? 'Add Collection' : 'Add Payment'}
          </button>
        )}
        {refundTab && !registerOnly && data.bookings.length > 0 && (
          <button type="button" onClick={() => setEntrySection('Customer Refunds')}>+ Record Refund</button>
        )}
        <input placeholder="Search records"
          aria-label="Search records"
          value={search}
          onChange={e => setSearch(e.target.value)} />

          <label>From</label>
          <PeriodDropdown
            label="Month"
            value={fromMonth}
            onChange={setFromMonth}
            options={monthNames.map((m,i) => ({label:m, value:String(i+1).padStart(2,'0')}))} />
          <PeriodDropdown
            label="Year"
            value={fromYear}
            onChange={setFromYear}
            options={years.map(y => ({label:y, value:y}))} />
          <label>To</label>
          <PeriodDropdown
            label="Month"
            value={toMonth}
            onChange={setToMonth}
            options={monthNames.map((m,i) => ({label:m, value:String(i+1).padStart(2,'0')}))} />
          <PeriodDropdown
            label="Year"
            value={toYear}
            onChange={setToYear}
            options={years.map(y => ({label:y, value:y}))} />
          {(fromMonth || fromYear || toMonth || toYear) &&
            <button type="button" onClick={clearPeriod}>Clear</button>}
      </>}

      </div>

      {section === 'Profit Sharing' && (
        <ProfitDistributions allocations={data.allocations} entries={data.entries} corpus={data.corpus}
          bookings={bookings.flatMap(b => (b.is_personal === false && b.status === 'Confirmed' || b.status === 'Cancelled') &&
            b.release && b.ledger ? [{
              id: b.query_id, reference: ref(b.query_id), customer_name: client(b.query_id),
              status: b.status, ledger: b.ledger, release: b.release, tcs_cash: b.tcs_cash,
            }] : [])} onSaved={() => {
              setSavedMessage('Finance register updated.')
              reloadPosted()
            }} />
      )}

      {obligationsTab && <SupplierDocuments payments={data.payments} archived={auditDocs.some(d => d.booking_reference === 'MT-FT-2026-0001')} reconcile={reference => (data.events && <PostedFinanceRegister
        bookings={data.queries.filter(q => q.reference === reference && (q.status === 'Confirmed' || q.status === 'Cancelled')).map(q => ({
          id: q.id, reference: q.reference, customer_name: q.customer_name,
          ledger: bookings.find(b => b.query_id === q.id)?.ledger,
        }))} events={data.events} payments={data.payments.map(p => ({
          id: p.id, query_id: p.query_id, amount: p.amount, vendor_name: p.vendor_name,
          transaction_reference: p.transaction_reference, reversed: p.reversed,
        }))} supplierOnly={true} fixedBooking onSaved={reloadPosted} />)} />}



      {savedMessage && <p role="status" className="mt-finance-message">{savedMessage}</p>}

      {entrySection && (
        <FinanceEntry
          key={entrySection}
          section={entrySection}
          bookings={data.queries.filter(q =>
            !q.is_test && (q.status === 'Confirmed' ||
              (entrySection === 'Collections' && ['Draft','Shared'].includes(q.status)) ||
              (entrySection === 'Customer Refunds' && ids.has(q.id) && ['Draft','Shared','Cancelled'].includes(q.status)))
          ).map(q => ({
            id: q.id,
            reference: q.reference,
            customer_name: q.customer_name
          }))}
          onClose={() => setEntrySection(null)}
          onSaved={() => {
            setEntrySection(null)
            setSearch('')
            clearPeriod()
            setSavedMessage('Transaction saved to Supabase.')
            reloadPosted()
          }}
        />
      )}

      {!obligationsTab && <>
      <div className={styles.financeTableWrap} role="region" aria-label={`${section} records`} tabIndex={0}>
        <table className={styles.financeTable}>
          <thead>
            <tr>{tableHeaders.map(h => <th key={h}>{h}</th>)}</tr>
          </thead>
          <tbody>
            {pageRows.map(({ row, href, action, transaction },i) => (
              <tr key={i}>
                {row.map((v,j) => showColumn(j) && (
                  <td key={j} data-numeric={/\d/.test(v)}>{v}</td>
                ))}
                {section === 'Tax Ledger' && <td>
                  <button type="button"
                    className={styles.collectionDetailsButton}
                    aria-label={`View tax details for ${row[0]}`}
                    onClick={() => setSelectedTransaction({ row })}>
                    &#8250;
                  </button>
                </td>}
                {section === 'Client Accounts' && <td><button type="button" className={styles.collectionDetailsButton} title="Customer documents" aria-label={`Customer documents for ${row[0]}`} onClick={()=>{const q=data.queries.find(q=>q.reference===row[0]);if(q)setInvoiceBooking({id:q.id,reference:q.reference,customer:client(q.id)})}}><FileText size={15} strokeWidth={1.6}/></button></td>}
                {['Collections', 'Payments'].includes(section) && (
                  <td>
                    <div className={styles.collectionDocumentActions}>
                      {href ? <a className="mt-receipt-link"
                        href={href}
                        target="_blank" rel="noopener noreferrer">
                        <FileText size={14} strokeWidth={1.6} role="img" aria-label={action} />
                      </a> : '—'}
                      {transaction?.reversed && <span>Reversed</span>}
                      {isTransactionRegister && (
                        <button type="button" className={styles.collectionDetailsButton}
                          title="Transaction details" aria-label={`Transaction details: ${row[section === 'Payments' ? 2 : 1]}, ${row[0]}`}
                          onClick={() => setSelectedTransaction({ transaction, row })}>⋯</button>
                      )}
                    </div>
                  </td>
                )}
              </tr>
            ))}
            {!visible.length && (
              <tr><td colSpan={tableHeaders.length}>
                No matching records
              </td></tr>
            )}
          </tbody>
        </table>
      </div>
      {pageCount >= 1 && <nav className={styles.financePagination}
        aria-label="Transaction pages">
        {(isTransactionRegister || section === 'Client Accounts' || section === 'Tax Ledger') && <span className={styles.collectionPageCount}>
          {visible.length ? `${(currentPage - 1) * pageSize + 1}–${Math.min(currentPage * pageSize, visible.length)} of ${visible.length}` : '0 records'}
        </span>}
        <button disabled={currentPage === 1}
          onClick={() => setPage(currentPage - 1)}>‹ Prev</button>
        {Array.from({length: pageCount}, (_, i) => i + 1).map(n =>
          <button key={n} aria-current={n === currentPage ? 'page' : undefined}
            onClick={() => setPage(n)}>{n}</button>
        )}
        <button disabled={currentPage === pageCount}
          onClick={() => setPage(currentPage + 1)}>Next ›</button>
      </nav>}
      </>}

      {invoiceBooking && <ClientTaxInvoices key={invoiceBooking.id} queryId={invoiceBooking.id} reference={invoiceBooking.reference} customer={invoiceBooking.customer} onClose={()=>setInvoiceBooking(null)}/>}
      {selectedTransaction && <dialog className={styles.collectionTransactionDialog}
        aria-label="Transaction details"
        ref={node => { if (node && !node.open) node.showModal() }}
        onClose={() => setSelectedTransaction(null)}>
        <h3>{section === 'Tax Ledger' ? 'Tax Details' : 'Transaction details'}</h3>
        <dl>{selectedTransaction.row.map((value, i) => <div key={i}>
          <dt>{headers[i]}</dt><dd>{value}</dd>
        </div>)}</dl>
        {selectedTransaction.transaction?.reversed ? <p>Reversed transaction</p> :
          !registerOnly && selectedTransaction.transaction ? <FinanceReversal id={selectedTransaction.transaction.id} kind={selectedTransaction.transaction.kind}
            onSaved={() => { setSelectedTransaction(null); reloadPosted() }} /> : null}
        <button type="button" className={styles.collectionCloseButton}
          onClick={() => setSelectedTransaction(null)}>Close</button>
      </dialog>}
    </section>
  )
}
