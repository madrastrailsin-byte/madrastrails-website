'use client'
import {useHydrated} from '@/components/useHydrated'
import {trackCandy} from './CandyAnalytics'
import {useState, type FormEvent} from 'react'
import s from './CandyDepartures.module.css'

const moods=['Relaxed','Adventure','Family time','Romance','Culture & food','Luxury','Not decided']
export default function CandyPlanForm({
  initialHolidayStyle = '',
  initialDestination = '',
  initialDays = '',
  initialJourneyNotes = '',
  initialMood = ''
}: {
  initialHolidayStyle?: string
  initialDestination?: string
  initialDays?: string
  initialJourneyNotes?: string
  initialMood?: string
}) {
  const [children,setChildren]=useState(0)
  const [mood,setMood]=useState<string[]>(moods.includes(initialMood)?[initialMood]:[])
  const [message,setMessage]=useState('')
  const [lastBrief,setLastBrief]=useState('')
  const [lastUrl,setLastUrl]=useState('')
  const hydrated=useHydrated()
  const today=new Date()
  const minDate=`${today.getFullYear()}-${String(today.getMonth()+1).padStart(2,'0')}-${String(today.getDate()).padStart(2,'0')}`
  function send(event:FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form=new FormData(event.currentTarget)
    const value=(name:string)=>String(form.get(name)??'').trim()
    const name=value('name'),phone=value('phone'),destination=value('destination')
    if(!name||!destination||!/^\d{10}$/.test(phone)){setMessage('Please enter your name, destination and valid 10-digit mobile number.');return}
    const ages=Array.from({length:children},(_,i)=>value(`age-${i}`))
    const text=['Hello MadrasTrails! I would like help planning a trip.',`Name: ${name}`,`Mobile: +91${phone}`,value('email')&&`Email: ${value('email')}`,`Destination: ${destination}`,`Travel date: ${value('date')||'Flexible'}`,`Travellers: ${value('adults')} adult(s), ${children} child(ren)`,children>0&&`Children’s ages: ${ages.join(', ')}`,value('days')&&`Duration: ${value('days')} days`,value('hotel')&&`Hotel preference: ${value('hotel')}`,mood.length&&`Travel style: ${mood.join(', ')}`,value('budget')&&`Approximate total budget: ${value('budget')}`,value('notes')&&`Other details: ${value('notes')}`].filter(Boolean).join('\n')
    const url=`https://wa.me/917891876918?text=${encodeURIComponent(text)}`
    setLastBrief(text)
    setLastUrl(url)
    trackCandy('whatsapp_handoff')
    window.open(url,'_blank','noopener,noreferrer')
    setMessage('Your trip brief is ready. Send the pre-filled message in WhatsApp to complete your enquiry.')
  }
  return <form className={s.tripForm} onSubmit={send} onChange={()=>{
      setLastBrief('')
      setLastUrl('')
      setMessage('')
    }}>
    <div className={s.formRibbon}><span>YOUR BOARDING FORM</span><span>THE DETAILS</span></div>
    <fieldset className={s.formSection}><legend>01. WHO’S GOING?</legend><div className={s.fields}><label>Full name<input name="name" autoComplete="name" maxLength={100} required placeholder="Your name"/></label><label>Mobile number<div className={s.phone}><span>+91</span><input name="phone" type="tel" inputMode="numeric" autoComplete="tel-national" pattern="[0-9]{10}" maxLength={10} required placeholder="10 digits"/></div></label><label>Email (optional)<input name="email" type="email" autoComplete="email" maxLength={150} placeholder="you@example.com"/></label><label>Adults<input name="adults" type="number" min={1} max={99} defaultValue={2} required/></label><label>Children<input name="children" type="number" min={0} max={20} value={children} onChange={e=>setChildren(Math.max(0,Math.min(20,Math.floor(Number(e.target.value)||0))))} required/></label>{Array.from({length:children},(_,i)=><label key={i}>Child {i+1} age at travel (years)<input name={`age-${i}`} type="number" min={0} max={17} step={1} required placeholder="Age"/></label>)}</div></fieldset>
    <fieldset className={s.formSection}><legend>02. WHERE & WHEN?</legend><div className={s.fields}><label>Destination<input name="destination" defaultValue={initialDestination} required maxLength={140} placeholder="Country or city"/></label><label>Departure date (optional)<input name="date" type="date" min={hydrated ? minDate : undefined}/></label><label>Number of days (optional)<input name="days" defaultValue={initialDays} type="number" min={1} max={365} placeholder="e.g. 7"/></label><label>Hotel preference<select name="hotel" defaultValue=""><option value="">Flexible</option><option>3 star</option><option>4 star</option><option>5 star</option></select></label></div></fieldset>
    <fieldset className={s.formSection}><legend>03. WHAT’S YOUR VIBE?</legend><div className={s.moods}>{moods.map(item=><button key={item} type="button" aria-pressed={mood.includes(item)} onClick={()=>{setLastUrl('');setLastBrief('');setMessage('');setMood(prev=>
      prev.includes(item)
        ?prev.filter(x=>x!==item)
        :item==='Not decided'
          ?[item]
          :[...prev.filter(x=>x!=='Not decided'),item]
    )}}>{item}</button>)}</div><div className={s.fields}><label>Approximate total budget (optional)<input name="budget" maxLength={80} placeholder="e.g. ₹2,00,000"/></label><label className={s.wide}>Anything else? (optional)<textarea name="notes" defaultValue={[
      initialHolidayStyle?`Holiday preference: ${initialHolidayStyle}`:'',
      initialJourneyNotes
    ].filter(Boolean).join('\n').slice(0,1000)} rows={4} maxLength={1000} placeholder="Special occasions, preferred flights, must-see places…"/></label></div></fieldset>
    <div className={s.formEnd}><p>Continue via WhatsApp to send this brief to MadrasTrails. Nothing is submitted until you send the message.</p><button type="submit">Continue on WhatsApp</button>{lastUrl&&<div className="candy-brief-recovery">
      <a href={lastUrl} target="_blank" rel="noopener noreferrer">
        Reopen WhatsApp brief
      </a>
      <button type="button" onClick={async()=>{
        try{
          await navigator.clipboard.writeText(lastBrief)
          setMessage('Trip brief copied.')
        }catch{
          setMessage('Unable to copy. Please reopen WhatsApp.')
        }
      }}>Copy trip brief</button>
    </div>}
    <p role="status" className={s.status}>{message}</p></div>
  </form>
}
