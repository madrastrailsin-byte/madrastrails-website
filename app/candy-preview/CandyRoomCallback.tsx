'use client'
import {trackCandy} from './CandyAnalytics'
import { useId, useState, type FormEvent } from 'react'
import { submitEnquiry } from '@/lib/enquiries'
import s from './CandyRoom.module.css'

export default function CandyRoomCallback({context=''}:{context?:string}) {
  const phoneId=useId()
  const [phone,setPhone] = useState('')
  const [busy,setBusy] = useState(false)
  const [message,setMessage] = useState('')
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy) return
    if (!/^\d{10}$/.test(phone)) { setMessage('Enter a valid 10-digit mobile number.'); return }
    setBusy(true); setMessage('')
    try {
      const url=new URL(window.location.href)
      const tool=url.searchParams.get('tool')

      const source=context||(
        url.pathname.endsWith('/travel-desk')
          ?tool==='visa'?'Visa assistance':tool==='forex'?'Forex':'Travel desk'
          :url.pathname.endsWith('/plan')
            ?'Trip planning'
            :url.pathname.endsWith('/holidays')
              ?'Holidays'
              :''
      )

      await submitEnquiry({
        type:'callback',
        phone:`+91${phone}`,
        ...(source?{context:source}:{})
      }); trackCandy('callback_success'); setPhone(''); setMessage('Request received. Our team will get in touch.') }
    catch { setMessage('Unable to send your request. Please try again.') }
    finally { setBusy(false) }
  }
  return <form data-candy-callback="true" onSubmit={submit} className={s.callback}>
    <label htmlFor={phoneId}>Your mobile number</label>
    <div className={s.phoneField}><span>+91</span><input id={phoneId} type="tel" inputMode="numeric" autoComplete="tel-national" placeholder="Mobile number" value={phone} maxLength={10} onChange={e=>{setPhone(e.target.value.replace(/\D/g,''));setMessage('')}} required/><button disabled={busy} type="submit">{busy ? 'Sending…' : 'Call me'}</button></div>
    <p className={s.formNote}>By submitting, you agree to be contacted about this request.</p><p role="status" className={s.status}>{message}</p>
  </form>
}
