import { randomUUID } from 'node:crypto'
import { NextResponse } from 'next/server'
import { z } from 'zod'
import { createSupabaseSessionClient } from '@/lib/supabase/session'
import { privateCustomerDb } from '@/lib/team/privateCustomerDb.server'
import { protectCustomerData, revealCustomerData } from '@/lib/team/sensitiveKeys.server'
import { identityFileMime, isProfile, maskIdentity, validateIdentityProfile, MAX_IDENTITY_FILE } from '@/lib/team/identityPolicy'

import { validateConsentEvidence } from '@/lib/team/consentPolicy'

export const runtime = 'nodejs'
const headers = { 'Cache-Control': 'private, no-store', 'X-Content-Type-Options': 'nosniff' }
const fail = (status: number, error='Identity records unavailable.') => NextResponse.json({error}, {status,headers})
const id = z.string().uuid()
const evidence=z.object({purpose:z.enum(['visa','travel-booking','tax','visa-and-tax','travel-and-tax']),authority:z.enum(['adult-self','parent-or-guardian']),confirmed:z.literal(true)}).strict()
const input = z.discriminatedUnion('action', [
  z.object({action:z.literal('list'),query:id}).strict(),
  z.object({action:z.literal('profile'),query:id,kind:z.enum(['primary','traveller']),profile:z.unknown(),evidence}).strict(),
  z.object({action:z.literal('upload'),query:id,kind:z.enum(['passport','pan','tcs-declaration']),content:z.string().max(Math.ceil(MAX_IDENTITY_FILE/3)*4)}).strict(),
  z.object({action:z.literal('masked'),query:id,record:id}).strict(),
  z.object({action:z.literal('reveal'),query:id,record:id}).strict(),
  z.object({action:z.literal('download'),query:id,record:id}).strict(),
  z.object({action:z.literal('retention-review'),query:id}).strict(),
  z.object({action:z.literal('hold'),query:id,held:z.boolean(),reason:z.enum(['legal','dispute','regulatory','released'])}).strict(),
  z.object({action:z.literal('retire'),query:id,record:id,reason:z.enum(['no-longer-required','withdrawal','duplicate'])}).strict(),
  z.object({action:z.literal('correct'),query:id,record:id,kind:z.enum(['primary','traveller']),profile:z.unknown(),evidence}).strict(),
])
async function boundedJson(request:Request) {
  const reader=request.body?.getReader()
  if (!reader) throw Error('Missing body')
  const chunks:Uint8Array[]=[]; let n=0
  while (true) {
    const {done,value}=await reader.read()
    if (done) break
    n+=value.byteLength
    if(n>2_900_000) {await reader.cancel(); throw Error('Request too large')}
    chunks.push(value)
  }
  return JSON.parse(Buffer.concat(chunks).toString('utf8'))
}
export async function POST(request:Request) {
  if(request.headers.get('origin')!==new URL(request.url).origin || request.headers.get('content-type')?.split(';')[0]!=='application/json') return fail(403)
  // Opt-in only after the isolated tests, scan workflow and retention review pass.
  if(process.env.MT_IDENTITY_DOCUMENTS_ENABLED!=='1') return fail(503,'Secure identity records are not enabled.')
  try {
    const session=await createSupabaseSessionClient()
    const {actor,service,identity}=await privateCustomerDb(session)
    const parsed=input.safeParse(await boundedJson(request))
    if(!parsed.success) return fail(400)
    const x=parsed.data; const query=x.query.toLowerCase(); const args={...identity,p_query:query}
    const active=async()=>{const r=await session.rpc('mt_active');return !r.error && r.data===true}
    if((x.action==='download'||x.action==='reveal'||x.action==='retire'||x.action==='correct')&&actor.role!=='admin') return fail(403)
    if(x.action==='list') {
      const r=await service.rpc('mt_identity_list',args)
      if(r.error||!Array.isArray(r.data)) return fail(403)
      return NextResponse.json({records:r.data,admin:actor.role==='admin'},{headers})
    }
    if(x.action==='retention-review'||x.action==='hold') {
      if(actor.role!=='admin') return fail(403)
      const r=x.action==='hold'?await service.rpc('mt_identity_hold',{...args,p_held:x.held,p_reason:x.reason}):await service.rpc('mt_identity_retention_review',args)
      if(r.error) return fail(403)
      return NextResponse.json({result:r.data},{headers})
    }
    if(x.action==='upload') return fail(503,'Document intake is disabled pending malware scanning and storage verification.')
    if(x.action==='profile'||x.action==='correct') {
      const profile=validateIdentityProfile(x.profile,x.kind)
      validateConsentEvidence(profile,x.kind,x.evidence.purpose,x.evidence.authority,x.evidence.confirmed)
      const record=randomUUID()
      const cipher=protectCustomerData(JSON.stringify(profile),['identity_records',record,`${query}:${x.kind}`])
      const r=await service.rpc('mt_identity_profile_with_evidence',{...args,p_record:record,p_kind:x.kind,p_cipher:cipher,p_previous:x.action==='correct'?x.record.toLowerCase():null,p_purpose:x.evidence.purpose,p_authority:x.evidence.authority})
      if(r.error||r.data!==record) return fail(r.error?.code==='42501'?403:409)
      return NextResponse.json({id:record},{headers})
    }
    if(x.action==='retire') {
      const record=x.record.toLowerCase()
      const r=await service.rpc('mt_identity_retire',{...args,p_record:record,p_reason:x.reason,p_new:null,p_cipher:null,p_kind:null})
      if(r.error||r.data!==true) return fail(r.error?.code==='42501'?403:409)
      return NextResponse.json({ok:true},{headers})
    }
    const record=x.record.toLowerCase()
    const r=await service.rpc('mt_identity_read',{...args,p_record:record,p_action:x.action})
    if(r.error||!r.data||typeof r.data.cipher!=='string') return fail(403)
    const {kind,mime,cipher}=r.data
    const plain=revealCustomerData(cipher,['identity_records',record,`${query}:${kind}`])
    if(x.action==='download') {
      if(!await active()) return fail(403,'Session expired')
      const bytes=Buffer.from(plain,'base64');const actual=identityFileMime(bytes)
      if(actual!==mime) return fail(403)
      const ext=actual==='application/pdf'?'pdf':actual==='image/jpeg'?'jpg':'png'
      return new Response(new Uint8Array(bytes),{headers:{...headers,'Content-Type':actual,'Content-Disposition':`attachment; filename="MadrasTrails-identity.${ext}"`,'Content-Security-Policy':"default-src 'none'; sandbox"}})
    }
    if(!isProfile(kind)) return fail(403)
    const profile=validateIdentityProfile(JSON.parse(plain),kind==='primary'?'primary':'traveller')
    if(x.action==='reveal'&&!await active()) return fail(403,'Session expired')
    return NextResponse.json({profile:x.action==='masked'?maskIdentity(profile):profile},{headers})
  } catch {return fail(400)}
}
