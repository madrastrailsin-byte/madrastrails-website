'use client'

import { useEffect, useState } from 'react'
import type { IdentityProfile, IdentityKind } from '@/lib/team/identityPolicy'
import { isProfile } from '@/lib/team/identityPolicy'

type Row = {id:string;kind:IdentityKind;scan:string;created_at:string}
const blank:IdentityProfile={name:'',dob:'',passport:'',expiry:'',pan:'',aadhaarLast4:''}
const labels:Record<IdentityKind,string>={primary:'Primary customer',traveller:'Additional traveller',passport:'Passport',pan:'PAN', 'tcs-declaration':'TCS declaration'}
const control='mt-1 w-full rounded-lg border border-[#d8d5cd] bg-white px-3 py-2 text-sm text-[#292929]'
const button='rounded-full border border-[#d8d5cd] px-3 py-2 text-xs'
async function request(query:string,body:Record<string,unknown>) {
  const r=await fetch('/api/team/identity',{method:'POST',credentials:'same-origin',cache:'no-store',headers:{'Content-Type':'application/json'},body:JSON.stringify({query,...body})})
  if(!r.ok) {
    throw Error('Identity operation unavailable. Check access, inputs or existing records.')
  }
  return r
}
export default function IdentityRecords({query,disabled}:{query:string;disabled:boolean}) {
  const [rows,setRows]=useState<Row[]>([])
  const [admin,setAdmin]=useState(false)
  const [profile,setProfile]=useState<IdentityProfile>(blank)
  const [correcting,setCorrecting]=useState<string|null>(null)
  const [reason,setReason]=useState<'no-longer-required'|'withdrawal'|'duplicate'>('no-longer-required')
  const [kind,setKind]=useState<'primary'|'traveller'>('primary')
  const [purpose,setPurpose]=useState<'visa'|'travel-booking'|'tax'|'visa-and-tax'|'travel-and-tax'>('visa')
  const [authority,setAuthority]=useState<'adult-self'|'parent-or-guardian'>('adult-self')
  const [confirmed,setConfirmed]=useState(false)
  const [review,setReview]=useState<{held:boolean;status:string;review_on:string|null;record_count:number;evidence_count:number}|null>(null)
  const [holdReason,setHoldReason]=useState<'legal'|'dispute'|'regulatory'>('legal')
  const [busy,setBusy]=useState(false)
  const [ready,setReady]=useState(false)
  const [message,setMessage]=useState('')
  const [view,setView]=useState<{id:string;profile:IdentityProfile}|null>(null)
  async function load() {
    const r=await (await request(query,{action:'list'})).json()
    if(!Array.isArray(r.records)) throw Error('Identity register unavailable')
    setRows(r.records);setAdmin(r.admin===true);setReady(true)
  }
  useEffect(()=>{
    let active=true
    void Promise.resolve().then(async () => {
      if (!active) return
      const r = await (await request(query,{action:'list'})).json()
      if(active&&Array.isArray(r.records)){setRows(r.records);setAdmin(r.admin===true);setReady(true)}
    }).catch(()=>{if(active)setMessage('Identity register unavailable.')})
    return()=>{active=false}
  },[query])
  useEffect(()=>{if(!view)return;const timer=setTimeout(()=>setView(null),30000);return()=>clearTimeout(timer)},[view])
  useEffect(()=>{const hide=()=>{if(document.hidden){setView(null);setProfile(blank);setConfirmed(false);setCorrecting(null)}};document.addEventListener('visibilitychange',hide);return()=>document.removeEventListener('visibilitychange',hide)},[])
  async function run(action:()=>Promise<void>) {
    if(busy||disabled||!ready)return
    setBusy(true);setMessage('');setView(null)
    try{await action()}catch(e){setMessage(e instanceof Error?e.message:'Identity operation unavailable.')}finally{setBusy(false)}
  }
  function save() {void run(async()=>{
    if(!confirmed)throw Error('Record the customer or guardian permission first.')
    const evidence={purpose,authority,confirmed}
    await request(query,correcting?{action:'correct',record:correcting,kind,profile,evidence}:{action:'profile',kind,profile,evidence})
    setConfirmed(false)
    setCorrecting(null);setProfile(blank);setMessage('Identity record saved.');await load()
  })}
  function retire(row:Row) {void run(async()=>{
    if(!window.confirm('Retire this private record? It will no longer be accessible through the CRM. This is not permanent erasure.'))return
    await request(query,{action:'retire',record:row.id,reason});setCorrecting(null);setProfile(blank);setMessage('Private record retired.');await load()
  })}
  function retention(held?:boolean) {void run(async()=>{
    if(held!==undefined) await request(query,{action:'hold',held,reason:held?holdReason:'released'})
    const r=await (await request(query,{action:'retention-review'})).json()
    setReview(r.result);setMessage('Retention review updated. No records deleted.')
  })}
  function read(row:Row,action:'masked'|'reveal'|'download') {void run(async()=>{
    const r=await request(query,{action,record:row.id})
    if(action!=='download'){const data=await r.json();setView({id:row.id,profile:data.profile});return}
    const mime=r.headers.get('content-type');const ext=mime==='application/pdf'?'pdf':mime==='image/jpeg'?'jpg':mime==='image/png'?'png':null
    if(!ext)throw Error('File unavailable')
    const url=URL.createObjectURL(await r.blob());const a=document.createElement('a');a.href=url;a.download=`MadrasTrails-identity.${ext}`;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)
  })}
  const field=(key:keyof IdentityProfile,label:string,type='text',maxLength=180)=><label key={key} className="text-sm">{label}<input autoComplete="off" type={type} maxLength={maxLength} className={control} value={profile[key]} onChange={e=>{setConfirmed(false);setProfile(p=>({...p,[key]:e.target.value}))}}/></label>
  return <div className="mt-4 border-t border-[#d8d5cd] pt-3">
    <h3 className="font-medium">Identity &amp; tax documents</h3>
    <p className="text-xs text-[#777771]">Private records · masked staff access · administrator-only verified downloads. Do not upload Aadhaar documents. GSTIN remains in billing details.</p>
    <fieldset disabled={disabled||busy||!ready} className="mt-2 grid gap-2">
      <label className="text-sm">Profile<select className={control} disabled={!!correcting} value={kind} onChange={e=>{setKind(e.target.value==='traveller'?'traveller':'primary');setProfile(blank);setPurpose('visa');setConfirmed(false)}}><option value="primary">Primary customer</option><option value="traveller">Additional traveller</option></select></label>
      {field('name','Full name')}{field('dob','Date of birth','date')}{field('passport','Passport number','text',20)}{field('expiry','Passport expiry','date')}
      {kind==='primary'&&<>{field('pan','PAN number (tax purpose only)','text',10)}</>}
      <label className="text-sm">Collection purpose<select className={control} value={purpose} onChange={e=>{setPurpose(e.target.value as typeof purpose);setConfirmed(false)}}><option value="visa">Visa processing</option><option value="travel-booking">Travel booking</option>{kind==='primary'&&<><option value="tax">Tax compliance</option><option value="visa-and-tax">Visa and tax compliance</option><option value="travel-and-tax">Travel booking and tax compliance</option></>}</select></label>
      <label className="text-sm">Permission source<select className={control} value={authority} onChange={e=>{setAuthority(e.target.value as typeof authority);setConfirmed(false)}}><option value="adult-self">Adult customer directly</option><option value="parent-or-guardian">Parent or lawful guardian</option></select></label>
      <label className="text-xs"><input type="checkbox" checked={confirmed} onChange={e=>setConfirmed(e.target.checked)}/> I confirm that I explained the selected purpose and recorded permission from the customer or guardian. Draft notice v1; local rehearsal only.</label>
      <button type="button" className={button} disabled={!confirmed||!correcting&&kind==='primary'&&rows.some(r=>r.kind==='primary')} onClick={save}>{correcting?'Save complete corrected profile':'Save private profile'}</button>
      {correcting&&<><p role="status" className="text-xs">Enter all required corrected details; the previous record will be retired.</p><button type="button" className={button} onClick={()=>{setCorrecting(null);setProfile(blank)}}>Cancel correction</button></>}
      <p className="text-xs">Document intake is disabled until scanning and storage safeguards are verified.</p>
    </fieldset>
    {admin&&<label className="text-sm">Reason for retiring a record<select className={control} value={reason} onChange={e=>setReason(e.target.value as typeof reason)}><option value="no-longer-required">No longer required</option><option value="withdrawal">Customer withdrawal</option><option value="duplicate">Duplicate</option></select></label>}
    {admin&&<div className="mt-3 grid gap-2 text-xs"><button type="button" className={button} disabled={busy} onClick={()=>retention()}>Review retention with MFA</button>{review&&<><p>{review.status} · Review date: {review.review_on??'After trip completion'} · {review.record_count} records · {review.evidence_count} permission records</p><label>Hold reason<select className={control} value={holdReason} onChange={e=>setHoldReason(e.target.value as typeof holdReason)}><option value="legal">Legal</option><option value="dispute">Dispute</option><option value="regulatory">Regulatory</option></select></label><button type="button" className={button} disabled={busy} onClick={()=>retention(!review.held)}>{review.held?'Release hold':'Place hold'}</button></>}</div>}
    {rows.map(row=><div className="mt-2 rounded-lg border border-[#d8d5cd] p-2 text-xs" key={row.id}>
      <p>{labels[row.kind]} · {row.scan==='not-applicable'?'Private profile':row.scan} · {row.created_at.slice(0,10)}</p>
      {isProfile(row.kind)?<><button type="button" disabled={busy} className={button} onClick={()=>read(row,'masked')}>View masked</button>{admin&&<button type="button" disabled={busy} className={button} onClick={()=>read(row,'reveal')}>Reveal with MFA</button>}</>:admin&&row.scan==='clean'?<button type="button" disabled={busy} className={button} onClick={()=>read(row,'download')}>Download with MFA</button>:null}
      {admin&&<><button type="button" disabled={busy||disabled} className={button} onClick={()=>retire(row)}>Retire with MFA</button>{isProfile(row.kind)&&<button type="button" disabled={busy||disabled} className={button} onClick={()=>{setView(null);setProfile(blank);setKind(row.kind==='primary'?'primary':'traveller');setCorrecting(row.id);setPurpose('visa');setConfirmed(false);setMessage('Enter the complete corrected profile above.')}}>Correct profile</button>}</>}
      {view?.id===row.id&&<div className="mt-2"><dl>{Object.entries(view.profile).filter(([,v])=>v).map(([k,v])=><div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl><button type="button" className={button} onClick={()=>setView(null)}>Hide</button></div>}
    </div>)}
    <p role="status" className="text-xs">{message}</p>
  </div>
}
