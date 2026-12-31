'use client'
import {billTo,verifiedSchema} from '@/lib/team/recipient'
import {loadProfile,saveProfile} from '@/lib/team/billingProfile'
import {focusBillingField,LocationFields,emptyLocation} from './queries/new/CustomerLocationFields'
import {InvoiceRecipient} from './InvoiceRecipient'

import { useEffect, useState } from 'react'
import { Lato } from 'next/font/google'
const invoiceLato = Lato({ subsets: ['latin'], weight: ['400', '700'], display: 'swap' })
import { createSupabaseBrowserClient } from '../../lib/supabase/browser'
import { paise } from '../../lib/team/pricingFinance'
import { supplierOutstanding } from '../../lib/team/supplierObligations'
import styles from './CustomerInvoice.module.css'
import StatutoryDocumentRegister from './StatutoryDocumentRegister'

type Account = {
  id: string
  reference: string
  customer_name: string
  completed: boolean
  sales_before_tax: number | null
  gst_amount: number | null
  vendor_payable: number | null
  vendor_paid: number | null
}
type Invoice = {
  id: string
  query_id: string
  kind: 'customer' | 'supplier'
  invoice_number: string
  invoice_date: string
  supplier_name: string
  object_path: string | null
}
const money = (value: number) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: 0, maximumFractionDigits: 0}).format(value)
export function SupplierAccountAmounts({ account }: { account: Pick<Account, 'vendor_payable' | 'vendor_paid'> }) {
  const { vendor_payable: payable, vendor_paid: paid } = account
  const balance = supplierOutstanding(payable === null ? null : paise(Number(payable)), paid === null ? null : paise(Number(paid)))
  return <p>
    Recorded supplier payable {payable === null ? 'pending' : money(Number(payable))} ·
    Actual supplier payments {paid === null ? 'pending' : money(Number(paid))} ·
    Outstanding {balance ? money(balance.outstanding / 100) : 'pending'}
    {balance && balance.advance > 0 ? ' · Advance ' + money(balance.advance / 100) : ''}
  </p>
}

const exact = (n: number | null) => n === null ? 'Not recorded' : new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',minimumFractionDigits:0,maximumFractionDigits:2}).format(n)
function dateLabel(value: string | null | undefined) {
  if (!value) return 'Not recorded'
  const date = new Date(value + 'T00:00:00Z')
  return Number.isNaN(date.getTime()) ? value : new Intl.DateTimeFormat('en-GB', {day:'numeric',month:'short',year:'numeric',timeZone:'UTC'}).format(date)
}
function amountWords(value: number | null): string {
  if (value === null || !Number.isFinite(value) || value < 0) return 'Not recorded'
  const ones = ['Zero','One','Two','Three','Four','Five','Six','Seven','Eight','Nine','Ten','Eleven','Twelve','Thirteen','Fourteen','Fifteen','Sixteen','Seventeen','Eighteen','Nineteen']
  const tens = ['','','Twenty','Thirty','Forty','Fifty','Sixty','Seventy','Eighty','Ninety']
  function words(n: number): string {
    if (n < 20) return ones[n]
    if (n < 100) return tens[Math.floor(n/10)] + (n%10 ? ' '+words(n%10) : '')
    for (const [unit,label] of [[10000000,'Crore'],[100000,'Lakh'],[1000,'Thousand'],[100,'Hundred']] as const) {
      if (n >= unit) return words(Math.floor(n/unit))+' '+label+(n%unit?' '+words(n%unit):'')
    }
    return ''
  }
  const pennies = Math.round(value*100)
  return 'Rupees '+words(Math.floor(pennies/100))+(pennies%100?' and '+words(pennies%100)+' Paise':'')+' Only'
}
const printStyles = `@page{size:A4;margin:12mm} .mt-draft-paper{box-sizing:border-box;width:100%;max-width:186mm;margin:0 auto;background:white;color:#263238;font:12px/1.45 Arial,sans-serif;padding:10mm;border:1px solid #dedbd3;text-align:left} .mt-draft-paper *{box-sizing:border-box} .mt-draft-paper p{margin:3px 0} .mt-draft-paper h2,.mt-draft-paper h3{margin:3px 0;color:#104b59} .mt-draft-header{display:flex;align-items:center;justify-content:space-between;gap:16px;border-bottom:2px solid #104b59;padding-bottom:14px} .mt-draft-header img{width:48%;max-width:230px;height:auto} .mt-draft-header>div{text-align:right} .mt-draft-header h2{font-size:23px;letter-spacing:1px} .mt-draft-header small,.mt-draft-parties small{color:#657778;font-size:10px;letter-spacing:1px} .mt-draft-issuer{padding:12px 0;border-bottom:1px solid #d8dfdf} .mt-draft-parties{display:grid;grid-template-columns:1fr 1fr;gap:24px;padding:18px 0} .mt-draft-table{width:100%;border-collapse:collapse;font-size:12px} .mt-draft-table th{background:#104b59;color:white;padding:10px;text-align:left} .mt-draft-table td{padding:12px 10px;border-bottom:1px solid #d8dfdf;vertical-align:top} .mt-draft-table :is(th,td):last-child{text-align:right;white-space:nowrap} .mt-draft-totals{margin:16px 0 20px auto;width:66%} .mt-draft-totals>div{display:flex;justify-content:space-between;gap:12px;padding:7px 8px;border-bottom:1px solid #e0e5e5} .mt-draft-totals>div:nth-child(5){background:#eaf1f0;color:#104b59;font-size:14px;font-weight:bold} .mt-draft-footer{display:grid;grid-template-columns:1fr 1fr;gap:20px;border-top:1px solid #d8dfdf;padding-top:16px;font-size:11px} .mt-draft-footer>div:last-child{text-align:right} .mt-sign-space{height:35px} .mt-draft-notice{font-size:10px;color:#7c4b28;border-top:1px solid #d8dfdf;padding-top:10px} .mt-draft-paper .mt-draft-table tbody td,.mt-draft-paper .mt-draft-table tbody td *{color:#263238!important;-webkit-text-fill-color:#263238!important;opacity:1!important;background:white!important} .mt-draft-paper .mt-draft-table thead th{color:#fff!important;-webkit-text-fill-color:#fff!important;background:#104b59!important} .mt-draft-words{font-size:11px;line-height:1.5;margin:8px 0 14px!important;color:#263238!important}  @media print{body{margin:0;background:white} .mt-draft-paper{border:0;padding:0;max-width:none;print-color-adjust:exact;-webkit-print-color-adjust:exact} .mt-draft-table,.mt-draft-totals,.mt-draft-footer{break-inside:avoid}}`
import { registeredBusiness as billing } from '@/lib/team/registeredBusiness'
type Agreed = {booking_reference:string; agreed_paise:number; collected_paise:number; gst_collected_paise:number|null; tcs_collected_paise:number|null}
type Journey = {destination:string;travel_date:string;trip_completed_on:string|null}
export default function ClientTaxInvoices({queryId,reference,customer,onClose}:{queryId:string;reference:string;customer:string;onClose:()=>void}) {
  const [account,setAccount]=useState<(Account & {tcs_amount:number|null})|null>(null)
  const [agreed,setAgreed]=useState<Agreed|null>(null)
  const [journey,setJourney]=useState<Journey|null>(null)
  const [issued,setIssued]=useState<Invoice[]>([])
  const [message,setMessage]=useState('')
  const [loading,setLoading]=useState(true)
  const [editing,setEditing]=useState(false)
  const [preview,setPreview]=useState(false)
  const [profile,setProfile]=useState(emptyLocation)
  const party=billTo(profile)
  const place=party?.place??''
  const [saving,setSaving]=useState(false)
  const [profileReady,setProfileReady]=useState(false)
  const [tab,setTab]=useState<'invoice'|'statutory'>('invoice')
  useEffect(()=>{
    let active=true
    const db=createSupabaseBrowserClient()
    void Promise.all([db.rpc('team_tax_invoice_account',{p_query:queryId}),db.from('team_client_tax_invoices').select('id,query_id,kind,invoice_number,invoice_date,supplier_name,object_path').eq('query_id',queryId).eq('kind','customer'),db.rpc('get_team_agreed_financial_summary'),db.from('team_queries').select('destination,travel_date,trip_completed_on').eq('id',queryId).maybeSingle(),loadProfile(queryId).then(result=>({data:result,error:false})).catch(()=>({data:null,error:true}))]).then(([a,b,c,d,e])=>{
      if(!active)return
      if(a.error||b.error||c.error||d.error){setMessage('Some invoice records could not be loaded. Review missing information.');}
      setAccount(a.data?.[0]??null);setIssued(b.data??[])
      setAgreed((c.data as Agreed[]|null)?.find(r=>r.booking_reference===reference)??null)
      setJourney(d.data??null)
      if(e.error){setMessage('Billing details could not be loaded. Check administrator access and secure customer storage.');return}
      if(e.data)setProfile({...emptyLocation,...e.data})
      setProfileReady(!!e.data)
    }).catch(()=>{if(active)setMessage('Invoice records could not be loaded.')}).finally(()=>{if(active)setLoading(false)})
    return()=>{active=false}
  },[queryId,reference])
  async function saveDetails(form:HTMLFormElement){
    if(!profileReady||saving)return
    const result=verifiedSchema.safeParse({...profile.billing,...profile.recipient,version:profile.version})
    if(!result.success){
      const issue = result.error.issues[0]
      setMessage(issue.message)
      focusBillingField(form,String(issue.path[0] ?? 'name'),issue.message)
      return
    }
    setSaving(true);setMessage('')
    try{
      const saved = await saveProfile(queryId,profile,false)
      setProfile({...profile,version:saved.version})
      setEditing(false);setMessage('Billing details saved.')
    }catch{setMessage('Review unavailable. Check MFA and reopen customer documents to reload the current version.')}
    finally{setSaving(false)}
  }
  async function showPreview(){
    if(preview){setPreview(false);return}
    if(!party||saving)return
    setSaving(true)
    try{
      const current=await loadProfile(queryId)
      setProfile({...emptyLocation,...current})
      if(billTo(current)?.version!==party.version){setMessage('Billing details changed. Check the latest recipient before previewing.');return}
      setPreview(true)
    }catch{setMessage('Unable to confirm the current recipient.')}
    finally{setSaving(false)}
  }
  async function printDraft(){
    const paper=document.getElementById('mt-invoice-draft')
    if(!paper||!party)return
    const w=window.open('','_blank','width=900,height=1100')
    if(!w){setMessage('Allow pop-ups to save the draft PDF.');return}
    w.opener=null
    try{
      const latest=await loadProfile(queryId)
      if(billTo(latest)?.version!==party.version)throw Error('Stale draft')
    }catch{
      w.close()
      setPreview(false)
      setMessage('Billing details changed or could not be confirmed. Reload before printing.')
      return
    }
    if(w.closed)return
    w.document.title='MadrasTrails – Invoice draft'
    const css=w.document.createElement('style');css.textContent=printStyles;w.document.head.appendChild(css)
    const copy=w.document.importNode(paper,true);w.document.body.appendChild(copy)
    const img=copy.querySelector('img');if(img){img.src=new URL(img.getAttribute('src')!,window.location.origin).href}
    const sheets=Array.from(document.querySelectorAll<HTMLLinkElement>('link[rel="stylesheet"]'))
    const loaded=sheets.map(sheet=>new Promise<void>(resolve=>{
      const link=w.document.createElement('link');link.rel='stylesheet';link.href=sheet.href
      link.onload=()=>resolve();link.onerror=()=>resolve();w.document.head.insertBefore(link,css)
    }))
    const imageReady=img&&!img.complete?new Promise<void>(resolve=>{img.onload=()=>resolve();img.onerror=()=>resolve()}):Promise.resolve()
    void Promise.all([...loaded,imageReady]).then(async()=>{
      await w.document.fonts.ready
      if(!w.closed){w.focus();w.print()}
    })
  }
  const gst=agreed?.gst_collected_paise!=null?Number(agreed.gst_collected_paise)/100:account?.gst_amount!=null?Number(account.gst_amount):null
  const tcs=agreed?.tcs_collected_paise!=null?Number(agreed.tcs_collected_paise)/100:account?.tcs_amount!=null?Number(account.tcs_amount):null
  const payable=agreed?Number(agreed.agreed_paise)/100:null
  const received=agreed?Number(agreed.collected_paise)/100:null
  const base=account?.sales_before_tax!=null?Number(account.sales_before_tax):null
  const residual=base===null&&payable!==null&&gst!==null&&tcs!==null?Math.round((payable-gst-tcs)*100)/100:null
  const invoiceTotal=base!==null&&gst!==null?Math.round((base+gst)*100)/100:null
  const balance=payable!==null&&received!==null?Math.round((payable-received)*100)/100:null
  const intraState = /^Tamil\s*Nadu\s*\(33\)$/i.test(place.trim())
  const gstPaise = gst === null ? null : Math.round(gst*100)
  const proposedCgst = intraState && gstPaise !== null ? Math.floor(gstPaise/2)/100 : null
  const proposedSgst = intraState && gstPaise !== null ? (gstPaise-Math.floor(gstPaise/2))/100 : null
  const items=[['Recorded taxable value',base],['GST collected',gst],['TCS collected',tcs],['Agreed customer payable',payable],['Net received',received],['Balance payable',balance]] as const
  return <dialog className={styles.dialog} aria-label="Customer documents" ref={node=>{if(node&&!node.open)node.showModal()}} onClose={onClose}>
    <header className={styles.heading}><div><h2>Customer documents</h2><p>{reference} · {customer}</p></div><button type="button" onClick={onClose} aria-label="Close">×</button></header>
    <nav className={styles.tabs}><button type="button" aria-pressed={tab==='invoice'} onClick={()=>setTab('invoice')}>Tax Invoice</button><button type="button" aria-pressed={tab==='statutory'} onClick={()=>setTab('statutory')}>Official GST / TCS documents</button></nav>
    {tab==='statutory'?<StatutoryDocumentRegister queryId={queryId} party={editing?null:party}/>:<>
      {loading&&<p>Loading invoice records…</p>}{message&&<p role="alert">{message}</p>}
      {issued.map(doc=><a className={styles.primary} key={doc.id} href={'/team/tax-invoices/'+doc.id} target="_blank" rel="noreferrer">View / save PDF · {doc.invoice_number}</a>)}
      {!loading&&!issued.length&&<>
        <section className={styles.preview}><h3>{party?.name??"Billing details incomplete"}</h3><p>{journey?.destination??'Destination not recorded'} · {dateLabel(journey?.travel_date)}</p>
        {items.map(([label,value])=><div key={label} style={{display:'flex',justifyContent:'space-between',padding:'7px 0',borderBottom:'1px solid #dedbd3'}}><span>{label}</span><strong>{exact(value)}</strong></div>)}
        {residual!==null&&<p>Amount excluding recorded GST and TCS: {exact(residual)} (not verified taxable value).</p>}
        <p>Service classification, tax split and statutory particulars require verification.</p></section>
        <div className={styles.tabs}>
        <button type="button" disabled={!profileReady||saving} onClick={()=>{setPreview(false);setEditing(!editing)}}>{editing?'Hide details':'Billing & Invoice Details'}</button>
        <button type="button" disabled={!party||editing||saving} onClick={()=>void showPreview()}>{preview?'Hide preview':'Preview invoice'}</button></div>
        {editing&&<form className={styles.form} onSubmit={e=>{e.preventDefault();void saveDetails(e.currentTarget)}}>
        <LocationFields admin section="billing" disabled={saving} value={profile} onChange={setProfile}/>
        <label className={styles.full} style={{display:'block'}}><input key={JSON.stringify([profile.billing,profile.recipient])} type="checkbox" required disabled={saving}/> I checked the recipient, address, place of supply and applicable registration against supporting evidence.</label>
        <button className={styles.primary} disabled={!profileReady||saving} type="submit">{saving?'Saving…':'Confirm recipient'}</button>
        </form>}
        {preview&&party&&<><div className={styles.draftScroll}><article id="mt-invoice-draft" className="mt-draft-paper" style={{fontFamily:invoiceLato.style.fontFamily}}>
          <header className="mt-draft-header"><img src="/images/brand/madrastrails-invoice-logo.png" alt="MadrasTrails"/><div><h2>TAX INVOICE</h2><small>DRAFT · NOT ISSUED</small></div></header>
          <div className="mt-draft-issuer"><strong>{billing.trade} · Proprietor: {billing.name}</strong><p>{billing.address}</p><p>GSTIN: {billing.gstin}</p></div>
          <div className="mt-draft-parties"><InvoiceRecipient party={party}/><section><small>INVOICE PARTICULARS</small><p>Invoice no.: Assigned on issue</p><p>Issue date: Assigned on issue</p><p>Booking: {reference}</p><p>Destination: {journey?.destination??'Pending'}</p><p>Travel: {dateLabel(journey?.travel_date)}</p><p>Trip completion: {dateLabel(journey?.trip_completed_on)}</p><p>Place of supply: {place||'Pending verification'}</p></section></div>
          <table className="mt-draft-table"><thead><tr><th>Service particulars</th><th>SAC</th><th>Taxable value</th></tr></thead><tbody><tr><td>{journey?.destination??'Travel'} booking<br/><small>Detailed service classification pending verification</small></td><td>Pending<br/><small>998555 if verified as tour operator service</small></td><td>{exact(base)}</td></tr></tbody></table>
          <div className="mt-draft-totals">{[['Taxable value',base],['GST recorded (split pending)',gst],['GST invoice total (excluding TCS)',invoiceTotal],['TCS collected separately',tcs],['Total customer payable',payable],['Net received',received],['Balance payable',balance]].map(([label,value])=><div key={String(label)}><span>{label}</span><strong>{exact(value as number|null)}</strong></div>)}</div>
          {proposedCgst!==null&&<p className="mt-draft-words">Indicative GST split (subject to verification): CGST {exact(proposedCgst)} · SGST {exact(proposedSgst)}</p>}<p className="mt-draft-words"><strong>Total payable in words:</strong> {amountWords(payable)}</p><footer className="mt-draft-footer"><div><strong>Thank you for travelling with MadrasTrails.</strong><p>www.madrastrails.in</p></div><div><p>For MadrasTrails</p><div className="mt-sign-space"/><strong>{billing.name}</strong><p>Authorized signatory · pending</p></div></footer>
          <p className="mt-draft-notice">DRAFT ONLY — not valid for tax credit or statutory reporting. Tax classification and signature pending verification.</p>
        </article></div><button type="button" className={styles.primary} onClick={printDraft}>Save Draft PDF</button></>}

      </>}
    </>}
  </dialog>
}
