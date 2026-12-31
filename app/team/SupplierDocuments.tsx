'use client'

import { downloadPrivateDocument } from '@/lib/team/privateDocument'
import { useEffect, useState, type FormEvent } from 'react'
import { createSupabaseBrowserClient } from '../../lib/supabase/browser'
import styles from './SupplierDocuments.module.css'
import { FileText, Search, UploadCloud, Plus } from 'lucide-react'
import type { ReactNode } from 'react'

type Booking = { id: string; reference: string; customer_name: string }
type Payment = { query_id: string; vendor_name: string; reversed?: boolean }
type Doc = { id: string; booking_reference: string; supplier_name: string; document_type: string; category: string; document_number: string; document_date: string; amount: number | null; object_path: string }
type Legacy = { id: string; query_id: string; supplier_name: string; invoice_number: string; invoice_date: string; object_path: string }
type Draft = { file: File; number: string; date: string; amount: string }
const bucket = 'team-supplier-tax-invoices'
const categories = ['Land Package','Flights','Accommodation','Visa','Travel Insurance','Transportation','Sightseeing','Forex','Combined Package','Others']
const labels: Record<string,string> = { 'Land Package':'Land Package / DMC', Transportation:'Transfers & Transportation', Sightseeing:'Sightseeing & Activities' }
const money = (n: number | null) => n === null ? 'Not recorded' : new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR'}).format(Number(n))

export default function SupplierDocuments({payments, archived, reconcile}: {payments: Payment[]; archived: boolean; reconcile: (reference: string) => ReactNode}) {
  const [bookings,setBookings] = useState<Booking[]>([])
  const [docs,setDocs] = useState<Doc[]>([])
  const [legacy,setLegacy] = useState<Legacy[]>([])
  const [search,setSearch] = useState('')
  const [filter,setFilter] = useState('')
  const [detail,setDetail] = useState<Doc | null>(null)
  const [page,setPage] = useState(1)
  const [booking,setBooking] = useState('')
  const [supplier,setSupplier] = useState('')
  const [other,setOther] = useState('')
  const [kind,setKind] = useState('Tax Invoice')
  const [category,setCategory] = useState('')
  const [drafts,setDrafts] = useState<Draft[]>([])
  const [open,setOpen] = useState(false)
  const [pending,setPending] = useState(false)
  const [ready,setReady] = useState(false)
  const [message,setMessage] = useState('')
  const [revision,setRevision] = useState(0)
  useEffect(() => {
    let active = true
    const db = createSupabaseBrowserClient()
    queueMicrotask(() => { if (active) setReady(false) })
    void Promise.all([
      db.from('team_queries').select('id,reference,customer_name').eq('is_test',false).order('reference'),
      db.from('team_supplier_documents').select('*').order('document_date',{ascending:false}),
      db.from('team_client_tax_invoices').select('id,query_id,supplier_name,invoice_number,invoice_date,object_path').eq('kind','supplier'),
    ]).then(([b,d,l]) => {
      if (!active) return
      if (b.error || d.error || l.error) {setMessage('Supplier document register unavailable.'); return}
      setBookings(b.data ?? []); setDocs(d.data ?? []); setLegacy(l.data ?? []); setReady(true)
    }).catch(() => {if(active) setMessage('Supplier document register unavailable.')})
    return () => {active=false}
  },[revision])
  const options = [...bookings, ...(archived ? [{id:'archive',reference:'MT-FT-2026-0001',customer_name:'Mr. Aathifulhaq'}] : [])]
  const selected = options.find(b=>b.reference===booking)
  const suppliers = [...new Set([
    ...payments.filter(p=>p.query_id===selected?.id && !p.reversed).map(p=>p.vendor_name),
    ...docs.filter(d=>d.booking_reference===booking).map(d=>d.supplier_name),
    ...legacy.filter(d=>d.query_id===selected?.id).map(d=>d.supplier_name),
    ...(booking==='MT-FT-2026-0001'?['Riya Travel']:[]),
  ].filter(Boolean))].sort()
  const rows: Doc[] = [...docs, ...legacy.map(d=>({id:d.id, booking_reference:bookings.find(b=>b.id===d.query_id)?.reference ?? 'Unknown',supplier_name:d.supplier_name,document_type:'Tax Invoice',category:'Unclassified',document_number:d.invoice_number,document_date:d.invoice_date,amount:null,object_path:d.object_path}))].sort((a,b)=>b.document_date.localeCompare(a.document_date))
  const customer = (ref:string) => options.find(b=>b.reference===ref)?.customer_name ?? ref
  const visible = rows.filter(d=>(!filter || d.document_type===filter) && [customer(d.booking_reference),d.booking_reference,d.supplier_name,d.document_number].join(' ').toLowerCase().includes(search.toLowerCase()))
  const pages=Math.max(1,Math.ceil(visible.length/10)); const current=Math.min(page,pages)
  const update = (i:number,key:'number'|'date'|'amount',value:string)=>setDrafts(old=>old.map((d,j)=>i===j?{...d,[key]:value}:d))
  async function save(e:FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if(pending || !ready || !selected || !drafts.length) return
    const name = (supplier==='__other' ? other : supplier).trim()
    if(!name || !category) return
    setPending(true); setMessage('')
    const db=createSupabaseBrowserClient()
    let count=0
    try {
      const normalize=(s:string)=>s.trim().toLowerCase()
      const keys=new Set<string>()
      for(const d of drafts){
        if(!d.file.size || d.file.size>10485760 || !d.file.name.toLowerCase().endsWith('.pdf') || await d.file.slice(0,5).text()!=='%PDF-') throw new Error('Choose valid PDFs up to 10 MB each.')
        if(!d.number.trim() || !d.date || !/^\d{1,12}(\.\d{1,2})?$/.test(d.amount)) throw new Error('Complete each document reference, date and INR amount.')
        const key=normalize(d.number)
        if(keys.has(key) || rows.some(r=>r.booking_reference===booking && normalize(r.supplier_name)===normalize(name) && r.document_type===kind && normalize(r.document_number)===key)) throw new Error('Duplicate document reference: '+d.number)
        keys.add(key)
      }
      for(const d of drafts){
        // Stable object name allows a registration retry without another uploaded copy.
        const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',await d.file.arrayBuffer()))).map(n=>n.toString(16).padStart(2,'0')).join('')
        const token=[hash.slice(0,8),hash.slice(8,12),hash.slice(12,16),hash.slice(16,20),hash.slice(20,32)].join('-')
        const path=booking+'/'+token+'.pdf'
        const upload=await db.storage.from(bucket).upload(path,d.file,{contentType:'application/pdf',upsert:false})
        if(upload.error && !/already exists|duplicate/i.test(upload.error.message)) throw upload.error
        const result=await db.rpc('save_team_supplier_document',{p_booking:booking,p_supplier:name,p_type:kind,p_category:category,p_number:d.number.trim(),p_date:d.date,p_amount:Number(d.amount),p_path:path})
        if(result.error) throw result.error
        count++
      }
      setDrafts([]); setOpen(false); setMessage(`${count} document(s) saved. No financial posting created.`)
    }catch(error){
      setDrafts(old=>old.slice(count))
      setMessage(`${count ? count+' saved. ' : ''}${(error as {message?:string}).message ?? 'Upload failed.'} Review the register before retrying.`)
    }finally{setPending(false);setRevision(n=>n+1)}
  }
  async function download(d:Doc){
    try { await downloadPrivateDocument(bucket, d.object_path) }
    catch { setMessage('Unable to download the document.') }
  }
  return <section className={styles.register} aria-label="Supplier documents">
    <div className={styles.tools}>
      <label className={styles.search}><Search size={17}/><input aria-label="Search customer or supplier" placeholder="Search customer or supplier" value={search} onChange={e=>{setSearch(e.target.value);setPage(1)}}/></label>
      <select aria-label="Document filter" value={filter} onChange={e=>{setFilter(e.target.value);setPage(1)}}><option value="">All documents</option><option>Tax Invoice</option><option>Payment Receipt</option><option>Proforma Invoice</option></select>
      <button className={styles.primary} type="button" disabled={!ready || pending} onClick={()=>{setBooking('');setSupplier('');setOther('');setCategory('');setKind('Tax Invoice');setDrafts([]);setMessage('');setOpen(true)}}><Plus size={16}/> Add Document</button>
    </div>
    {!open && message && <p role="status">{message}</p>}
    <div className={styles.tableWrap}><table><thead><tr>{['Customer','Supplier','Document','Amount','PDF'].map(h=><th key={h}>{h}</th>)}</tr></thead><tbody>{visible.slice((current-1)*10,current*10).map(d=><tr key={d.id}><td><button className={styles.customer} type="button" onClick={()=>{setMessage('');setDetail(d)}}>{customer(d.booking_reference)}</button></td><td>{d.supplier_name}</td><td>{d.document_type}</td><td>{money(d.amount)}</td><td><div className={styles.actions}><button type="button" aria-label="Download PDF" title="Download PDF" onClick={()=>void download(d)}><FileText size={17}/></button><button type="button" aria-label="Document details" onClick={()=>{setMessage('');setDetail(d)}}>⋯</button></div></td></tr>)}{!visible.length && <tr><td colSpan={5}>{ready?'No matching supplier documents':'Loading documents…'}</td></tr>}</tbody></table></div>
    <nav className={styles.pages} aria-label="Document pages"><span>{visible.length} records</span><button disabled={current===1} onClick={()=>setPage(current-1)}>‹ Prev</button><span>{current} / {pages}</span><button disabled={current===pages} onClick={()=>setPage(current+1)}>Next ›</button></nav>
    {open && <dialog className={styles.modal} aria-label="Add supplier document" ref={node=>{if(node && !node.open)node.showModal()}} onCancel={e=>{e.preventDefault();if(!pending)setOpen(false)}}>
      <h3>Add Supplier Document</h3>
      <form onSubmit={e=>void save(e)}><fieldset disabled={pending || !ready} className={styles.fields}>
        <label className={styles.full}>Customer / Booking<select required value={booking} onChange={e=>{setBooking(e.target.value);setSupplier('');setOther('')}}><option value="">Select customer</option>{options.map(b=><option key={b.id} value={b.reference}>{b.reference} · {b.customer_name}</option>)}</select></label>
        <label>Supplier<select required value={supplier} onChange={e=>setSupplier(e.target.value)}><option value="">Select supplier</option>{suppliers.map(s=><option key={s}>{s}</option>)}<option value="__other">Other / enter supplier</option></select></label>
        <label>Service category<select required value={category} onChange={e=>setCategory(e.target.value)}><option value="">Select category</option>{categories.map(c=><option key={c} value={c}>{labels[c]??c}</option>)}</select></label>
        {supplier==='__other' && <label className={styles.full}>Supplier name<input required maxLength={200} value={other} onChange={e=>setOther(e.target.value)}/></label>}
        <div className={styles.full}>Document type<div className={styles.types}>{['Tax Invoice','Payment Receipt','Proforma Invoice'].map(t=><button key={t} type="button" aria-pressed={kind===t} onClick={()=>setKind(t)}>{t}</button>)}</div></div>
        <label className={`${styles.full} ${styles.drop}`}><UploadCloud size={30}/><strong>Choose PDF files</strong><small>Multiple PDFs supported · up to 10 MB each</small><input aria-label="Choose PDF files" type="file" accept="application/pdf,.pdf" multiple onChange={e=>setDrafts(Array.from(e.target.files??[]).map(file=>({file,number:'',date:'',amount:''})))}/></label>
        {drafts.map((d,i)=><div key={i} className={`${styles.full} ${styles.review}`}><strong>{d.file.name}</strong><div className={styles.reviewFields}><label>Reference<input required maxLength={160} value={d.number} onChange={e=>update(i,'number',e.target.value)}/></label><label>Date<input required type="date" value={d.date} onChange={e=>update(i,'date',e.target.value)}/></label><label>Amount (₹)<input required type="number" min="0" step="0.01" value={d.amount} onChange={e=>update(i,'amount',e.target.value)}/></label></div></div>)}
        <div className={`${styles.full} ${styles.footer}`}><button type="button" onClick={()=>setOpen(false)}>Cancel</button><button className={styles.primary} type="submit" disabled={!drafts.length}>{pending?'Saving…':'Save Documents'}</button></div>
      </fieldset></form>{message && <p role="status">{message}</p>}
    </dialog>}
    {detail && <dialog className={styles.modal} aria-label="Supplier document details" ref={node=>{if(node && !node.open)node.showModal()}} onCancel={e=>{e.preventDefault();setDetail(null)}}><h3>{customer(detail.booking_reference)}</h3><p>{detail.booking_reference} · {detail.supplier_name}</p><p>{detail.document_type} · {labels[detail.category]??detail.category}</p><p>{detail.document_number} · {detail.document_date} · {money(detail.amount)}</p><button type="button" onClick={()=>void download(detail)}>Download PDF</button>{reconcile(detail.booking_reference)}{message && <p role="status">{message}</p>}<div className={styles.footer}><button type="button" onClick={()=>setDetail(null)}>Close</button></div></dialog>}
  </section>
}
