'use client'

import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import type { SupabaseClient } from '@supabase/supabase-js'
import { ArrowUpRight } from 'lucide-react'
import OfficialBankCard from './OfficialBankCard'
import bank from './BusinessAccounts.module.css'
import styles from './DashboardGlass.module.css'
import { inr } from './useDashboardFinance'

type Figures = Record<string, number | null>
type Summary = {
  business: Figures
  scores: Record<string, Figures>
  own: Figures
  modes: Figures
  profit: Figures
}
type Register = {
  total: number
  rows: Array<{ purpose?:string; receiptId?:string; issued?:boolean; reference: string; customer: string; date: string; mode: string; payable: number | null; net: number | null; balance: number | null; amount: number | null }>
}

function useRead<T>(client: SupabaseClient, rpc: string | null, section = '', page = 1) {
  const key = JSON.stringify([rpc, section, page])
  const [result, setResult] = useState<{key:string; data:T|null}>()
  useEffect(() => {
    if (!rpc) return
    const controller = new AbortController()
    let revision = 0
    const method = rpc
    async function refresh() {
      const request = ++revision
      let value: T | null = null
      try {
        const { data, error } = await client.rpc(method, section ? {p_section:section,p_page:page} : {})
          .abortSignal(controller.signal)
        if (!error) value = data
      } catch {
        value = null
      } finally {
        if (!controller.signal.aborted && request === revision) setResult({key,data:value})
      }
    }
    queueMicrotask(() => { if (!controller.signal.aborted) void refresh() })
    window.addEventListener('focus',refresh)
    window.addEventListener('team-finance-posted',refresh)
    return () => {
      controller.abort()
      window.removeEventListener('focus',refresh)
      window.removeEventListener('team-finance-posted',refresh)
    }
  }, [client,rpc,key,section,page])
  return result?.key === key ? result.data : undefined
}

export function useStaffDashboard(client: SupabaseClient, enabled: boolean) {
  return useRead<Summary>(client,enabled ? 'staff_dashboard' : null)
}

type State = Summary | null | undefined
const money = (n?: number | null) => typeof n === 'number' && Number.isFinite(n) ? inr(n) : 'Pending'

export function StaffPerformance({state}: {state:State}) {
  const b = state?.business
  return <section className={styles.business}>
    <div className={styles.performance}>
      <h2>Business Performance</h2>
      {state === null && <p role="alert">Finance unavailable. Check your security session.</p>}
      <div className={styles.financialMetrics}>
        {[
          ['Closed Bookings', b?.closed ?? 'Pending'],
          ['Sales excl. tax', money(b?.sales)],
          ['Verified Profit', money(b?.verified)],
          ['Estimated Profit', money(b?.estimated)]
        ].map(([label,value]) => <div key={label} className={styles.financialCard}>
          <span>{label}</span><strong>{state ? value : '—'}</strong>
        </div>)}
      </div>
    </div>
    <div className={styles.scoreboard}>
      <h2>Team Scoreboard</h2>
      <table>
        <thead><tr><th>Name</th><th>Closed Bookings</th><th>Sales excl. tax</th></tr></thead>
        <tbody>{['Sree','Subi','Gideon'].map(name => {
          const score = state?.scores[name === 'Gideon' ? 'admin' : name.toLowerCase()]
          return <tr key={name}><td>{name}</td><td>{score?.closed ?? '—'}</td>
            <td>{state ? money(score?.sales) : '—'}</td></tr>
        })}</tbody>
      </table>
    </div>
  </section>
}

export function StaffSnapshots({state,open}: {state:State;open:(section:string)=>void}) {
  const cards = [
    ['Client Accounts',state?.own,{payable:'Total Payable',net:'Net Collected',balance:'Balance'}],
    ['Collections',state?.modes,{cash:'Cash',upi:'UPI',bank:'Bank Transfer',card:'Card'}],
    ['Payments',state?.own,{due:'Supplier Payable',paid:'Paid',outstanding:'Outstanding'}],
    ['Individual Profit',state?.profit,{allocated:'Allocated (approved)',distributed:'Distributed',available:'Available'}]
  ] as const
  return <section className={styles.snapshots} data-staff>
    {cards.map(([title,figures,labels]) => {
      const link = title !== 'Individual Profit'
      const content = <>
        <div className={styles.snapshotHeading}><h2>{title}</h2>{link && <ArrowUpRight size={16}/>}</div>
        {Object.entries(labels).map(([key,label]) => <div key={key} className={styles.snapshotRow}>
          <span>{label}</span><strong>{state ? money(figures?.[key]) : '—'}</strong>
        </div>)}
      </>
      return link ? <button key={title} className={styles.snapshotCard} onClick={()=>open(title)}>{content}</button>
        : <article key={title} className={styles.snapshotCard}>{content}</article>
    })}
  </section>
}

export function StaffSection({client,section}: {client:SupabaseClient;section:string}) {
  const [page,setPage] = useState(1)
  const router = useRouter()
  const [issuing,setIssuing]=useState(false)
  const [message,setMessage]=useState('')
  async function generate(id:string){
    if(issuing)return
    setIssuing(true)
    setMessage('')
    try{
      const result=await client.rpc('issue_team_receipt',{collection_id:id})
      if(result.error||!result.data?.receipt_number)throw Error()
      router.push('/team/receipts/'+id)
    }catch{setMessage('Receipt unavailable. Refresh Collections and check approval. Do not re-enter the payment.')}
    finally{setIssuing(false)}
  }
  const card = section === 'Bank Accounts'
  const accounts = section === 'Client Accounts'
  const details = useRead<{qr:string|null}>(client,card ? 'staff_bank_card' : null)
  const register = useRead<Register>(client,card ? null : 'staff_register',section,page)
  const receipts=section==='Collections'&&register?.rows.some(row=>!!row.receiptId)
  if (card) return <section className={bank.root}>
    {details ? <div className={styles.officialCard}><OfficialBankCard qr={details.qr}/></div>
      : <p role="status">{details === null ? 'Bank details unavailable.' : 'Loading bank details…'}</p>}
  </section>
  const pages = Math.max(1,Math.ceil((register?.total ?? 0)/12))
  return <section className={styles.financeWorkspace} data-payment-workspace="true">
    <h2>{section}</h2>
    {message&&<p role="status">{message}</p>}
    <div className={styles.financeTableWrap} role="region" aria-label={section} tabIndex={0}>
      <table className={styles.financeTable}>
        <thead><tr><th>Date</th><th>Reference</th><th>Customer</th>
          {accounts ? <><th>Payable</th><th>Net Collected</th><th>Balance</th></> : <><th>Purpose</th><th>Mode</th><th>Amount</th></>}
          {receipts&&<th>Receipt</th>}
        </tr></thead>
        <tbody>{register?.rows.map((r,i)=><tr key={i}>
          <td>{r.date ?? 'Pending'}</td><td>{r.reference}</td><td>{r.customer}</td>
          {accounts ? <><td>{money(r.payable)}</td><td>{money(r.net)}</td><td>{money(r.balance)}</td></>
            : <><td>{r.purpose || '—'}</td><td>{r.mode}</td><td>{money(r.amount)}</td></>}
          {receipts&&<td>{!r.receiptId?'—':r.issued?
            <a href={'/team/receipts/'+r.receiptId} className="underline">View Receipt</a>:
            <button type="button" disabled={issuing} className="underline" onClick={()=>void generate(r.receiptId!)}>Generate Receipt</button>}</td>}
        </tr>)}</tbody>
      </table>
      {!register?.rows.length && <p role="status">{register === null ? 'Register unavailable.' : register ? 'No records' : 'Loading…'}</p>}
    </div>
    <nav className={styles.financePagination} aria-label={section+' pages'}>
      <button disabled={page===1} onClick={()=>setPage(page-1)}>Previous</button>
      <span>Page {page} of {register ? pages : '—'}</span>
      <button disabled={page>=pages} onClick={()=>setPage(page+1)}>Next</button>
    </nav>
  </section>
}
