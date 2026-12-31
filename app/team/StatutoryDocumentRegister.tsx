'use client'
import { downloadPrivateDocument } from '@/lib/team/privateDocument'
import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react'
import { createSupabaseBrowserClient } from '@/lib/supabase/browser'

const bucket = 'team-statutory-documents'
const labels = {
  gst_invoice:'Issued GST invoice', gst_credit_note:'Issued GST credit note', gst_debit_note:'Issued GST debit note',
  tcs_form_133:'TRACES Form 133', tcs_form_27d:'TRACES Form 27D (legacy)', tcs_challan:'Official TCS remittance challan',
}
type Kind = keyof typeof labels
type Register = {
  revision: { id: string; revision: number } | null
  gstCorrectionPending: boolean
  remittances: { id: string; reference: string; amount: number }[]
  documents: { id: string; kind: Kind; reference: string; issued_on: string; path: string; active: boolean }[]
}

import {InvoiceRecipient,type InvoiceParty} from './InvoiceRecipient'
export default function StatutoryDocumentRegister({ queryId,party }: { queryId: string;party:InvoiceParty|null }) {
  const [data, setData] = useState<Register | null>(null)
  const [kind, setKind] = useState<Kind>('gst_invoice')
  const [eInvoice, setEInvoice] = useState('')
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const staged = useRef<{ file: File; path: string } | null>(null)
  const gst = kind.startsWith('gst_')
  const challan = kind === 'tcs_challan'
  const load = useCallback(async () => {
    const result = await createSupabaseBrowserClient().rpc('get_team_statutory_register',{ p_query:queryId })
    if (result.error) throw result.error
    setData(result.data)
  },[queryId])
  useEffect(() => {
    const timer = window.setTimeout(() => { void load().catch(() => setMessage('Statutory document register unavailable.')) },0)
    return () => window.clearTimeout(timer)
  },[load])

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy) return
    const form = event.currentTarget
    const fields = new FormData(form)
    const read = (key: string) => String(fields.get(key) ?? '').trim()
    if(kind==='gst_invoice'&&(!party||!fields.has('recipientMatched'))){
      setMessage('Verify the billing recipient and match the issued PDF before registering.');return
    }
    const file = fields.get('pdf')
    if (!(file instanceof File) || file.size < 5 || file.size > 10485760 || await file.slice(0,5).text() !== '%PDF-') {
      setMessage('Choose the original PDF, up to 10 MB.')
      return
    }
    setBusy(true)
    setMessage('')
    try {
      const db = createSupabaseBrowserClient()
      let path = staged.current?.file === file ? staged.current.path : null
      if (!path) {
        path = queryId+'/'+crypto.randomUUID()+'.pdf'
        const uploaded = await db.storage.from(bucket).upload(path,file,{ contentType:'application/pdf',upsert:false })
        if (uploaded.error) throw uploaded.error
        staged.current = { file,path }
      }
      const detail = gst ? {
        ...(kind==='gst_invoice'&&party?{recipientVersion:party.version,recipientMatched:true}:{}),
        revisionId:data?.revision?.id, gstin:read('gstin').toUpperCase(), placeOfSupply:read('placeOfSupply'),
        particularsVerified:fields.has('verified'), eInvoice, irn:read('irn'), taxable:read('taxable'), gst:read('gst'),
      } : challan ? { remittance_id:read('remittance'), amount:read('amount') } : {
        amount:read('amount'), financialYear:read('financialYear'), quarter:read('quarter'),
        statementReference:read('statementReference'), officialVerified:fields.has('verified'),
      }
      const result = await db.rpc('register_team_statutory_document', {
        p_query:queryId,p_kind:kind,p_reference:read('reference'),p_issued_on:read('date'),
        p_evidence:read('evidence'),p_path:path,p_detail:detail,
      })
      if (result.error) throw result.error
      staged.current = null
      form.reset()
      setEInvoice('')
      await load()
      setMessage('Official document registered.')
    } catch (error) {
      setMessage((error as { message?:string }).message || 'Unable to register the document.')
    } finally { setBusy(false) }
  }

  async function download(path: string) {
    try { await downloadPrivateDocument(bucket, path) }
    catch { setMessage('Unable to download the document.') }
  }

  return <details>
    <summary>Official GST and TCS documents</summary>
    {data?.gstCorrectionPending && <p role="status">An issued invoice needs a verified credit or debit note for the accepted amendment.</p>}
    {data?.documents.map(doc => <p key={doc.id}>
      <button type="button" onClick={() => void download(doc.path)}>{labels[doc.kind]} · {doc.reference} · {doc.issued_on}</button>
      {!doc.active && ' · Linked remittance reversed'}
    </p>)}
    {data && <form className="mt-finance-entry" onSubmit={save}>
      <fieldset className="mt-finance-fields" disabled={busy}>
        <label>Document<select value={kind} onChange={e => setKind(e.target.value as Kind)}>
          {Object.entries(labels).map(([key,label]) => <option key={key} value={key}>{label}</option>)}
        </select></label>
        <label>Official document reference<input name="reference" required maxLength={160} /></label>
        <label>Issue date<input name="date" type="date" required /></label>
        <label>Verification evidence<input name="evidence" required maxLength={500} /></label>
        {gst ? <>
          <p>Accepted price revision {data.revision?.revision ?? 'pending'}</p>
          <label>Issuer GSTIN<input name="gstin" required maxLength={15} /></label>
          <label>Place of supply and state code<input key={kind} name="placeOfSupply" required readOnly={kind==='gst_invoice'} defaultValue={kind==='gst_invoice'?party?.place:''}/></label>
          {kind==='gst_invoice'&&(party?<><InvoiceRecipient party={party}/><label><input type="checkbox" required name="recipientMatched"/> I matched the issued PDF to this billing recipient.</label></>:<p>Confirm billing details on the Tax Invoice tab first.</p>)}
          <label>IRP applicability<select value={eInvoice} onChange={e => setEInvoice(e.target.value)} required>
            <option value="">Select</option><option value="required">Required</option><option value="not_required">Not required</option>
          </select></label>
          {eInvoice==='required' && <label>IRN<input name="irn" required maxLength={64} /></label>}
          <label>Taxable value (₹)<input name="taxable" type="number" step="0.01" min="0" required /></label>
          <label>GST (₹)<input name="gst" type="number" step="0.01" min="0" required /></label>
          <label><input name="verified" type="checkbox" required /> Verified applicable invoice or note particulars, issuer signature and IRP QR where required.</label>
        </> : <>
          <label>TCS amount (₹)<input name="amount" type="number" step="0.01" min="0.01" required /></label>
          {challan ? <label>Posted remittance<select name="remittance" required defaultValue="">
            <option value="">Select</option>{data.remittances.map(row =>
              <option key={row.id} value={row.id}>{row.reference} · ₹{row.amount}</option>)}
          </select></label> : <>
            <label>Financial year start<input name="financialYear" type="number" min="2007" max="2099" required /></label>
            <label>Quarter<input name="quarter" type="number" min="1" max="4" required /></label>
            <label>Processed TCS statement reference<input name="statementReference" required /></label>
            <label><input type="checkbox" name="verified" required /> Verified the original TRACES certificate against the processed statement.</label>
          </>}
        </>}
        <label>Official PDF<input name="pdf" type="file" accept="application/pdf,.pdf" required /></label>
        <button type="submit" disabled={(gst && !data.revision)||(kind==='gst_invoice'&&!party)}>Register PDF</button>
      </fieldset>
    </form>}
    {message && <p role="status">{message}</p>}
  </details>
}
