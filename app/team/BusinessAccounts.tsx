'use client'

import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import { createSupabaseBrowserClient } from '../../lib/supabase/browser'
import OfficialBankCard from './OfficialBankCard'
import { RefreshCw } from 'lucide-react'
import styles from './BusinessAccounts.module.css'
import glass from './DashboardGlass.module.css'

const START = '2026-12-14'
const CAPITAL = 5000000
const PROFIT = 16726248
const TAX = 3226052
const TARGET = CAPITAL + PROFIT + TAX
const categories = { in: ['Capital introduced','Cash deposited','Bank interest','Other income'], out: ['Marketing','Customer gifts','Software subscriptions','Accounting and filing fees','Office and business expenses','Bank charges','Other operating expense','Cash withdrawn'] }
type Movement = {id:string;day:string;direction:'in'|'out';category:string;description:string;amount_paise:number;ref:string|null;booking:string|null;status:'bank'|'review'|'other'|'duplicate';account_status:string;fingerprint:string}
type Workspace = {opening:{opening_date:string;amount_paise:number;evidence:string}|null;rows:Movement[];qr:string|null}
const money = (p:number) => new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',minimumFractionDigits:0,maximumFractionDigits:2}).format(p/100)
const today = () => new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Kolkata',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date())
const dayLabel = (d:string) => new Date(d+'T00:00:00').toLocaleDateString('en-IN',{day:'2-digit',month:'short',year:'numeric'})
function parsePaise(v:string) { if(!/^\d{1,11}(\.\d{1,2})?$/.test(v.trim())) throw new Error('Enter an amount with up to two decimal places.'); const [a,b='']=v.trim().split('.'); return Number(a)*100+Number(b.padEnd(2,'0')) }
function loadImage(src:string):Promise<HTMLImageElement> {return new Promise((resolve,reject)=>{const i=new Image();i.onload=()=>resolve(i);i.onerror=()=>reject(new Error('Image could not be loaded.'));i.src=src})}

export default function BusinessAccounts({onProfitSharing}:{onProfitSharing:()=>void}) {
  const db=useMemo(()=>createSupabaseBrowserClient(),[])
  const [data,setData]=useState<Workspace|null>(null)
  const [message,setMessage]=useState('')
  const [error,setError]=useState('')
  const [busy,setBusy]=useState(false)
  const [loading,setLoading]=useState(true)
  const [tab,setTab]=useState('All transactions')
  const [search,setSearch]=useState('')
  const [page,setPage]=useState(1)
  const [form,setForm]=useState<'in'|'out'|'opening'|null>(null)
  const [review,setReview]=useState<Movement|null>(null)
  const [voidRow,setVoidRow]=useState<Movement|null>(null)
  const [requestId,setRequestId]=useState('')
  const version=useRef(0)
  const load = useCallback(() => {
    const request = ++version.current
    return Promise.resolve(db.rpc('get_team_business_bank_workspace')).then(result => {
      if (request !== version.current) return
      if (result.error) throw result.error
      setData(result.data)
    }).catch(() => {
      if (request !== version.current) return
      setData(null)
      setError('Business Accounts unavailable. Please try again.')
    }).finally(() => {
      if (request === version.current) setLoading(false)
    })
  }, [db])
  const refresh = useCallback(() => {
    setLoading(true)
    setError('')
    return load()
  }, [load])
  useEffect(() => {
    void load()
    const invalidate = () => { version.current++ }
    const reload = () => { void refresh() }
    window.addEventListener('team-finance-posted',reload)
    window.addEventListener('focus',reload)
    return () => {
      invalidate()
      window.removeEventListener('team-finance-posted',reload)
      window.removeEventListener('focus',reload)
    }
  }, [load, refresh])
  async function run(task:()=>Promise<void>,success:string) {if(busy)return;setBusy(true);setMessage('');setError('');try{await task();setForm(null);setReview(null);setVoidRow(null);setMessage(success);await refresh()}catch(e){setError(e&&typeof e==='object'&&'message' in e?String(e.message):'Unable to save.')}finally{setBusy(false)}}
  async function rpc(name:string,args:Record<string,unknown>) {const r=await db.rpc(name,args);if(r.error)throw r.error}
  function open(kind:'in'|'out'|'opening'){setRequestId(crypto.randomUUID());setForm(kind);setReview(null);setVoidRow(null);setError('')}
  function submit(e:FormEvent<HTMLFormElement>){e.preventDefault();const f=new FormData(e.currentTarget);const val=(k:string)=>String(f.get(k)??'').trim();void run(async()=>{const amount=parsePaise(val('amount'));if(form==='opening'){await rpc('confirm_team_business_bank_opening',{p_date:START,p_amount_paise:amount,p_evidence:val('evidence')})}else if(form==='in'||form==='out'){if(amount<=0)throw new Error('Enter a positive amount.');await rpc('record_team_business_bank_entry',{p_id:requestId,p_date:val('date'),p_direction:form,p_category:val('category'),p_description:val('description'),p_amount_paise:amount,p_reference:val('reference')})}},form==='opening'?'Opening balance confirmed.':'Bank movement recorded.')}
  async function uploadQr(file:File){await run(async()=>{if(!['image/png','image/jpeg','image/webp'].includes(file.type)||file.size>5000000)throw new Error('Choose a PNG, JPEG or WebP image under 5 MB.');const url=URL.createObjectURL(file);try{const image=await loadImage(url);if(!image.width||!image.height||image.width>5000||image.height>5000)throw new Error('Invalid image size.');const scale=Math.min(1,600/Math.max(image.width,image.height));const c=document.createElement('canvas');c.width=Math.round(image.width*scale);c.height=Math.round(image.height*scale);const ctx=c.getContext('2d');if(!ctx)throw new Error('Image processing unavailable.');ctx.fillStyle='#fff';ctx.fillRect(0,0,c.width,c.height);ctx.drawImage(image,0,0,c.width,c.height);await rpc('save_team_business_bank_qr',{p_png:c.toDataURL('image/png')})}finally{URL.revokeObjectURL(url)}},'QR image saved. Verify it scans to the official bank account.')}
  const rows=data?.rows??[]
  const opening=data?.opening?Number(data.opening.amount_paise):TARGET
  let running=opening,income=0,outgo=0
  const ledger = []
  for (const row of rows) {
    if (row.status === 'bank') {
      const amount = Number(row.amount_paise)
      if (row.direction === 'in') { income += amount; running += amount }
      else { outgo += amount; running -= amount }
    }
    ledger.push({ ...row, balance: running })
  }
  ledger.reverse()
  const pending=rows.filter(r=>r.status==='review'||r.status==='duplicate').length
  const visible=ledger.filter(r=>r.status!=='other'&&(tab==='All transactions'||(tab==='Needs review'?(r.status==='review'||r.status==='duplicate'):tab==='Business expenses'?r.id.startsWith('manual:')&&categories.out.includes(r.category)&&r.category!=='Cash withdrawn':tab==='Profit withdrawals'?r.category==='Profit withdrawal':false))&&[r.description,r.category,r.ref,r.booking,r.day].join(' ').toLowerCase().includes(search.toLowerCase()))
  const pages=Math.max(1,Math.ceil(visible.length/12)),current=Math.min(page,pages)
  return <section className={styles.root} aria-label="Business Accounts">
    {error&&<p className={styles.alert} role="alert">{error}</p>}{message&&<p className={styles.notice} role="status">{message}</p>}
    <div className={styles.overview}>
      <div className={styles.summary}>
        <div className={styles.balance}><span>{!data?'Bank balance unavailable':data.opening?'Recorded bank balance':'Expected bank balance · not confirmed'}</span><strong>{!data?'—':money(running)}</strong><small>{data?.opening?'Opening verified '+dayLabel(data.opening.opening_date):'Opening target · 14 Dec 2026 · awaiting funds confirmation'}{pending>0?' · '+pending+' movements need review':''}</small></div>
        <div className={styles.metrics}>{[['MadrasTrails Capital',CAPITAL],['Estimated Net Profit',PROFIT],['Money In',income],['Money Out',outgo],['Estimated Tax Reserve',TAX],['Balance less opening tax reserve',running-TAX]].map(([label,amount])=><div key={label}><span>{label}</span><strong>{data?money(Number(amount)):'—'}</strong></div>)}</div>
        <small>Tax reserve is the agreed opening provision, not a live tax ledger. Balance is recorded from CRM transactions, not a bank feed.</small>
        <div className={styles.actions}>{data&&!data.opening&&<button onClick={()=>open('opening')} disabled={busy}>Confirm opening balance</button>}<button onClick={()=>void refresh()} disabled={loading||busy}><RefreshCw size={14}/> Refresh</button><button onClick={onProfitSharing}>Profit payouts</button></div>
      </div>
      <OfficialBankCard qr={data?.qr ?? null} busy={busy || !data} onUpload={uploadQr} />
    </div>
    {form&&<form className={styles.form} onSubmit={submit} key={form}><h3>{form==='opening'?'Confirm actual opening balance':form==='in'?'Add non-booking income':'Add non-booking expense'}</h3>{form==='opening'?<><p>Enter the bank statement balance at the start of 14 December 2026, before that day&apos;s movements. Do not enter today&apos;s closing balance or double-count a later deposit.</p><label>Evidence / bank statement reference<input name="evidence" required maxLength={500}/></label></>:<><p>For actual IndusInd Bank movements only. Record booking payments and collections in their original CRM sections; use Profit Sharing for payouts.</p><label>Date<input type="date" name="date" min={START} max={today()} defaultValue={today()} required/></label><label>Category<select name="category" required>{categories[form].map(x=><option key={x}>{x}</option>)}</select></label><label>Description<input name="description" required maxLength={500}/></label><label>Bank transaction reference<input name="reference" required maxLength={160}/></label></>}<label>Amount (₹)<input name="amount" inputMode="decimal" required defaultValue={form==='opening'?(TARGET / 100).toFixed(2):''}/></label><div className={styles.actions}><button type="submit" disabled={busy}>{busy?'Saving…':'Save'}</button><button type="button" onClick={()=>setForm(null)} disabled={busy}>Cancel</button></div></form>}
    {review&&<form className={styles.form} onSubmit={e=>{e.preventDefault();const f=new FormData(e.currentTarget);void run(()=>rpc('review_team_business_bank_row',{p_id:review.id,p_fingerprint:review.fingerprint,p_decision:f.get('decision'),p_evidence:String(f.get('evidence'))}),'Movement reconciled.')}}><h3>Reconcile {review.description} · {money(Number(review.amount_paise))}</h3><label>Bank statement decision<select name="decision"><option value="bank">Confirmed IndusInd Bank movement</option><option value="other">Not an IndusInd Bank movement</option></select></label><label>Evidence<input required name="evidence" maxLength={500}/></label><div className={styles.actions}><button disabled={busy}>Save review</button><button type="button" onClick={()=>setReview(null)}>Cancel</button></div></form>}
    {voidRow&&<form className={styles.form} onSubmit={e=>{e.preventDefault();const f=new FormData(e.currentTarget);void run(()=>rpc('void_team_business_bank_entry',{p_id:voidRow.id.slice(7),p_reason:String(f.get('reason'))}),'Incorrect manual entry voided. Audit record retained.')}}><h3>Void incorrect manual entry</h3><p>{voidRow.description} · {money(Number(voidRow.amount_paise))}. Use only to correct a recording error, not to record a real refund.</p><label>Reason<input required name="reason" maxLength={500}/></label><div className={styles.actions}><button disabled={busy}>Confirm void</button><button type="button" onClick={()=>setVoidRow(null)}>Cancel</button></div></form>}
    <div className={styles.register}><div className={styles.toolbar}><nav className={styles.tabs} aria-label="Bank registers">{['All transactions','Business expenses','Profit withdrawals','Needs review'].map(t=><button key={t} aria-pressed={tab===t} onClick={()=>{setTab(t);setPage(1)}}>{t}{t==='Needs review'&&pending?' ('+pending+')':''}</button>)}</nav><div className={styles.actions}><input placeholder="Search records" aria-label="Search bank transactions" value={search} onChange={e=>{setSearch(e.target.value);setPage(1)}}/><button onClick={()=>open('in')} disabled={!data||busy}>+ Add Income</button><button onClick={()=>open('out')} disabled={!data||busy}>+ Add Expense</button></div></div><div className={styles.tableWrap}><table><thead><tr>{['Date','Particulars','Reference','Credit','Debit','Running balance','Status'].map(h=><th key={h}>{h}</th>)}</tr></thead><tbody>{visible.slice((current-1)*12,current*12).map(r=><tr key={r.id}><td>{dayLabel(r.day)}</td><td>{r.description}<small>{r.category}{r.booking?' · '+r.booking:''}</small></td><td>{r.ref??'—'}</td><td>{r.direction==='in'?money(Number(r.amount_paise)):'—'}</td><td>{r.direction==='out'?money(Number(r.amount_paise)):'—'}</td><td>{r.status==='bank'?money(r.balance):'—'}</td><td>{r.status==='bank'?'Recorded':r.status==='duplicate'?'Duplicate — review source': 'Needs review'}{r.account_status==='review'&&r.status!=='duplicate'&&<button onClick={()=>{setForm(null);setVoidRow(null);setReview(r)}} disabled={busy}>Review</button>}{r.id.startsWith('manual:')&&<button onClick={()=>{setForm(null);setReview(null);setVoidRow(r)}} disabled={busy}>Void</button>}</td></tr>)}{data&&tab==='All transactions'&&!search&&current===pages&&<tr><td>{dayLabel(START)}</td><td>{data.opening?'Opening balance':'Opening balance target'}</td><td>—</td><td>—</td><td>—</td><td>{money(opening)}</td><td>{data.opening?'Confirmed':'Unconfirmed'}</td></tr>}{!visible.length&&(tab!=='All transactions'||search||!data)&&<tr><td colSpan={7}>{loading?'Loading…':'No matching transactions'}</td></tr>}</tbody></table></div><nav className={glass.financePagination} aria-label="Bank transaction pages"><span className={glass.collectionPageCount}>{visible.length} transactions</span><button disabled={current===1} onClick={()=>setPage(current-1)}>‹ Prev</button><button aria-current="page">{current} / {pages}</button><button disabled={current===pages} onClick={()=>setPage(current+1)}>Next ›</button></nav></div>
  </section>
}
