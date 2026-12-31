'use client'

import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { createSupabaseBrowserClient } from '@/lib/supabase/browser'
import { confirmCode } from './StepUp'
import styles from './security.module.css'

type Login = { active: boolean; fresh: boolean; factor: string | null; enrollment: boolean }
type Session = { id: string; user: string; current: boolean; device: string | null; started: string; activity: string }
type Device = { id: string; user: string; label: string; since: string }
type Monitor = { sessions: Session[]; devices: Device[] }
const when = (value: string) => new Date(value).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })

export default function TeamSecurity({ embedded = false }: { embedded?: boolean }) {
  const [info, setInfo] = useState<Login>()
  const [records, setRecords] = useState<Monitor>()
  const [factor, setFactor] = useState('')
  const [qr, setQr] = useState('')
  const [trust, setTrust] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [audit, setAudit] = useState<{event:string;actor:string;occurred_at:string;query_id:string|null;source:string|null}[] | null>(null)
  const [isAdmin,setIsAdmin] = useState(false)
  const [checking, setChecking] = useState(false)

  const load = useCallback(async () => {
    const db = createSupabaseBrowserClient()
    const { data } = await db.rpc('mt_login')
    if (!data) throw Error('Session unavailable')
    if (embedded && data.active) return window.location.replace('/team')
    setInfo(data)
    if (data.factor) setFactor(data.factor)
    if (data.active) {
      const result = await db.rpc('mt_monitor')
      if (result.error) throw Error()
      setRecords(result.data)
      setIsAdmin(data.username === 'admin')
    } else if (data.enrollment && !data.factor) {
      const { data: factors } = await db.auth.mfa.listFactors()
      const verified = factors?.totp[0]
      if (verified) setFactor(verified.id)
    }
  }, [embedded])
  useEffect(() => {
    let active = true
    queueMicrotask(() => {
      if (active) void load().catch(() => setError('Unable to load account security. Please sign in again.'))
    })
    return () => { active = false }
  }, [load])
  async function enroll() {
    setBusy(true)
    try {
      const { data, error } = await createSupabaseBrowserClient().auth.mfa.enroll({
        factorType: 'totp', issuer: 'MadrasTrails', friendlyName: 'MadrasTrails ' + crypto.randomUUID().slice(0, 8),
      })
      if (error) throw error
      setFactor(data.id)
      setQr(data.totp.qr_code)
    } catch { setError('Unable to enroll. Contact the security administrator for assisted setup.') }
    finally { setBusy(false) }
  }
  async function verify(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    setBusy(true)
    setError('')
    try {
      await confirmCode(factor, String(form.get('code')), String(form.get('ticket') ?? ''), String(form.get('label') ?? ''))
      setQr('')
      window.location.replace(info?.active ? '/team/security' : '/team')
    } catch (failure) {
      const reason = failure instanceof Error ? failure.message : ''
      setError(reason === 'Authenticator code rejected'
        ? 'Code rejected. Use the next code from your authenticator app.'
        : reason === 'Activation denied'
          ? 'Code verified, but session activation was denied. Check your setup approval or sign in again.'
          : 'Unable to complete verification. Please sign in again.')
    }
    finally { setBusy(false) }
  }
  async function revoke(kind: 'session' | 'device', id: string) {
    if (!window.confirm(kind === 'device' ? 'Revoke this device and end its sessions?' : 'End this session?')) return
    setBusy(true)
    try {
      const { error } = await createSupabaseBrowserClient().rpc('mt_revoke', { p_kind: kind, p_target: id })
      if (error) throw error
      await load()
    } catch { setError('Unable to manage access. Check your session and permissions.') }
    finally { setBusy(false) }
  }
  async function showAudit() {
    setAudit(null);setBusy(true);setError('')
    try {
      const r=await createSupabaseBrowserClient().rpc('mt_privacy_recent')
      if(r.error||!Array.isArray(r.data)) throw Error()
      setAudit(r.data)
    } catch {setError('Audit access unavailable. Check your session and permissions.')}
    finally {setBusy(false)}
  }
  useEffect(()=>{const clear=()=>{if(document.hidden)setAudit(null)};document.addEventListener('visibilitychange',clear);return()=>document.removeEventListener('visibilitychange',clear)},[])
  async function exit() {
    const db = createSupabaseBrowserClient()
    const current = records?.sessions.find(s => s.current)
    if (current) await db.rpc('mt_revoke', { p_kind: 'session', p_target: current.id })
    await db.auth.signOut({ scope: 'local' })
    window.location.replace((() => { try { return sessionStorage.getItem('mt:team-entry') === 'candy' ? '/candy-preview' : '/' } catch { return '/' } })())
  }

  const Container = embedded ? 'div' : 'main'
  return <Container className={embedded ? undefined : styles.scene}>
    <section className={embedded ? styles.embedded : styles.panel}>
      <p className={styles.brand}>MadrasTrails</p>
      <h1>{info?.active ? 'Account security' : 'Two-step verification'}</h1>
      {!info ? <p>Checking your sign-in…</p> : !info.active || checking ? <>
        {!factor && info.enrollment && <>
          <p>Set up an authenticator app on a device you control. Have your private setup approval ready.</p>
          <button disabled={busy} onClick={enroll}>Set up authenticator</button>
        </>}
        {!factor && !info.enrollment && <p>Setup needs approval. Ask your security administrator to confirm your identity and issue a one-time setup code, then sign in again.</p>}
        {factor && <form onSubmit={verify}>
          {qr && <>
            <p>Scan this code in your authenticator. Keep it private.</p>
            {/* A local data URL must never pass through an image optimizer. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img alt="Authenticator setup QR code" src={qr} width={204} height={204} />
          </>}
          {!info.factor && <label>Private setup approval<input name="ticket" type="password" required autoComplete="off" maxLength={100} /></label>}
          <label>Six-digit authenticator code<input required inputMode="numeric" name="code" pattern="[0-9]{6}" maxLength={6} autoComplete="one-time-code" /></label>
          <label><input type="checkbox" checked={trust} onChange={e => setTrust(e.target.checked)} /> Remember this private device</label>
          {trust && <label>Device name<input name="label" required maxLength={60} placeholder="My laptop" /></label>}
          <p>Remembered devices still require an authenticator code at every sign-in.</p>
          <button disabled={busy}>Verify and continue</button>
        </form>}
        <details><summary>Lost your authenticator?</summary><p>Contact the designated security operator using a known channel. Recovery requires independent identity verification. Never send your password, QR image or authenticator code.</p></details>
      </> : <>
        <p>Sessions end after 60 minutes without activity or eight hours from sign-in. Times shown in India Standard Time.</p>
        <button onClick={() => {setAudit(null);setChecking(true)}}>Register device</button>
        <h2>Active sessions</h2>
        {records?.sessions.map(s => <article key={s.id}>
          <strong>{s.user} · {s.device || 'Unregistered browser'} {s.current && '(current)'}</strong>
          <p>Started {when(s.started)} · Last active {when(s.activity)}</p>
          <button disabled={busy} onClick={() => void revoke('session', s.id)}>End session</button>
        </article>)}
        <h2>Trusted devices</h2>
        {!records?.devices.length && <p>No registered devices.</p>}
        {records?.devices.map(d => <article key={d.id}>
          <strong>{d.user} · {d.label}</strong><p>Registered {when(d.since)}</p>
          <button disabled={busy} onClick={() => void revoke('device', d.id)}>Revoke device</button>
        </article>)}
        {isAdmin&&<><h2>Privacy audit</h2><button disabled={busy} onClick={()=>void showAudit()}>View recent audit events</button>{audit&&<><button onClick={()=>setAudit(null)}>Hide audit</button><div role="region" aria-label="Recent privacy audit events" tabIndex={0} style={{maxHeight:240,overflow:'auto'}}>{audit.length===0?<p>No audit events.</p>:audit.map((e,i)=><p key={`${e.occurred_at}-${i}`}>{e.event} · {e.actor} · {when(e.occurred_at)}{e.source ? ` · ${e.source}` : ''}{e.query_id ? ` · ${e.query_id}` : ''}</p>)}</div></>}</>}
        <button onClick={() => void load().catch(() => setError('Unable to refresh sessions.'))}>Refresh list</button>
        <a href="/team">Return to dashboard</a>
      </>}
      {error && <p role="alert">{error}</p>}
      <button onClick={() => void exit()}>Sign out</button>
    </section>
  </Container>
}
