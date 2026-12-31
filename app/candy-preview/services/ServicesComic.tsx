'use client'

import {useRouter as useSpotlightRouter} from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import type { CSSProperties } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import s from './ServicesComic.module.css'

type Service = { id:string; name:string; copy:string; details:readonly string[]; prep:string }
type Scene = { id:string; alt:string; tone:string; side:string; w:number; h:number; narration?:string; quote?:string; service?:string }
const rows: Scene[][] = [
  [
    {
      "id": "office",
      "alt": "The couple discover the MadrasTrails office on a colourful Chennai street.",
      "tone": "mint",
      "side": "left",
      "w": 1536,
      "h": 1024,
      "narration": "Once upon a time in Madras…",
      "quote": "It’s time to explore the world!"
    },
    {
      "id": "planning",
      "alt": "A consultant works with the couple at a desk covered with maps.",
      "tone": "yellow",
      "side": "right",
      "w": 950,
      "h": 529,
      "service": "custom-holidays"
    }
  ],
  [
    {
      "id": "visa",
      "alt": "The couple happily read their visa approval letter together.",
      "tone": "coral",
      "side": "left",
      "w": 1405,
      "h": 684,
      "service": "visas"
    },
    {
      "id": "flight",
      "alt": "The couple walk through the airport with their luggage, ready to board their flight.",
      "tone": "blue",
      "side": "left",
      "w": 1672,
      "h": 941,
      "service": "flights"
    }
  ],
  [
    {
      "id": "transfer",
      "alt": "A professional chauffeur welcomes the couple beside a luxury sedan at the airport arrivals terminal.",
      "tone": "orange",
      "side": "right",
      "w": 1672,
      "h": 941,
      "service": "transfers"
    },
    {
      "id": "stays",
      "alt": "The couple relax beside a turquoise pool at a luxurious heritage resort surrounded by tropical gardens.",
      "tone": "pink",
      "side": "right",
      "w": 1434,
      "h": 692,
      "quote": "Can we stay another week?",
      "service": "stays"
    }
  ],
  [
    {
      "id": "explore",
      "alt": "The couple explore Rome and admire the Colosseum.",
      "tone": "lime",
      "side": "left",
      "w": 1671,
      "h": 941,
      "service": "experiences"
    },
    {
      "id": "support",
      "alt": "The couple call after losing their travel voucher. A MadrasTrails consultant reassures them and sends a replacement.",
      "tone": "blue",
      "side": "right",
      "w": 1774,
      "h": 887,
      "service": "support"
    }
  ],
  [
    {
      "id": "forex",
      "alt": "The couple enjoy shopping in a European city with euros and colourful shopping bags.",
      "tone": "yellow",
      "side": "left",
      "w": 1755,
      "h": 896,
      "quote": "Good thing we brought euros!",
      "service": "forex"
    },
    {
      "id": "insurance",
      "alt": "The couple receive medical assistance at an overseas clinic and use their travel insurance for a covered injury.",
      "tone": "pink",
      "side": "left",
      "w": 1668,
      "h": 943,
      "narration": "An unexpected twist.",
      "service": "insurance"
    }
  ],
  [
    {
      "id": "cruise",
      "alt": "The couple relax on a luxurious cruise deck with elegant dining lounges, a swimming pool and panoramic sunset ocean views.",
      "tone": "aqua",
      "side": "right",
      "w": 1755,
      "h": 896,
      "quote": "Now THIS is the life!",
      "service": "cruises"
    },
    {
      "id": "home",
      "alt": "The couple return home through airport arrivals, cherishing their holiday memories and dreaming about their next adventure.",
      "tone": "orange",
      "side": "right",
      "w": 1755,
      "h": 896,
      "narration": "Back home.",
      "quote": "Monday already?!"
    }
  ]
]
const wideNotes:Record<string,string>={visa:'Documents, applications and guidance.',stays:'Stays selected around your trip.',forex:'Foreign currency before you fly.'}
const artPath = (id:string) => id === 'home' ? '/images/candy-services-comic-v4/home-premium.png' : id === 'cruise' ? '/images/candy-services-comic-v4/cruise-premium.png' : id === 'insurance' ? '/images/candy-services-comic-v4/insurance-premium.png' : id === 'forex' ? '/images/candy-services-comic-v4/forex-premium.png' : id === 'support' ? '/images/candy-services-comic-v4/support-premium.png' : id === 'explore' ? '/images/candy-services-comic-v4/sightseeing-premium.png' : id === 'stays' ? '/images/candy-services-comic-v4/stays-premium.png' : id === 'transfer' ? '/images/candy-services-comic-v4/transfers-premium.png' : id === 'flight' ? '/images/candy-services-comic-v4/flights-premium.png' : id === 'visa' ? '/images/candy-services-comic-v4/visa-premium.png' :
  id === 'planning'
    ? '/images/candy-services-comic-v4/planning-premium.png'
    : `/images/candy-services-comic-v4/${id}.webp`
const logo = '/images/brand/madrastrails-home-logo.png'
const extras:readonly Service[] = [
  {id:'transfers',name:'Airport transfers',copy:'As part of a customised holiday, we help coordinate arrival pickups and onward transport to your accommodation.',details:['Airport pickup coordination','Transport suited to your group','Arrival and departure planning'],prep:'Flight details, destination, luggage and group size.'},
  {id:'experiences',name:'Sightseeing & experiences',copy:'Build the trip around the things you actually want to experience.',details:['Day-wise sightseeing suggestions','Local activities and cultural experiences','Time to explore at your own pace'],prep:'Your interests, preferred pace and any accessibility requirements.'},
  {id:'support',name:'Customer support',copy:'Need to clarify a travel arrangement or ask for help along the way? Contact our team for assistance.',details:['Booking and itinerary questions','Coordination with relevant travel providers','Guidance on next steps when plans change'],prep:'Your booking reference and a brief description of the issue.'},
]
const displayName:Record<string,string>={'custom-holidays':'Custom holidays',visas:'Visa assistance',flights:'Flights',transfers:'Airport transfers',stays:'Stays',experiences:'Sightseeing & experiences',support:'Customer support',forex:'Forex',insurance:'Travel insurance',cruises:'Luxury cruises'}
const routes:Record<string,string>={visas:'/travel-desk?tool=visa',forex:'/travel-desk?tool=forex',experiences:'/experiences',transfers:'/plan','custom-holidays':'/plan'}
const routeLabels:Record<string,string>={visas:'Open visa travel desk',forex:'Open forex travel desk',experiences:'Explore experiences',transfers:'Plan my holiday','custom-holidays':'Plan my holiday'}

export default function ServicesComic({services,requested}:{services:readonly Service[];requested?:string}) {
  const aliases:Record<string,string>={visa:'visas','visa-assistance':'visas','travel-insurance':'insurance','luxury-cruises':'cruises'}
  const initial=requested ? aliases[requested]||requested : ''

const spotlightRouter=useSpotlightRouter()
const standalone=Boolean(initial && (
  services.some(item=>item.id===initial) ||
  extras.some(item=>item.id===initial)
))
const [expanded,setExpanded]=useState(standalone?initial:'')

  const dialog=useRef<HTMLDialogElement>(null)
  const trigger=useRef<HTMLButtonElement|null>(null)
  const initialized=useRef('')
  const storyRef=useRef<HTMLElement>(null)
  const active=services.find(item=>item.id===expanded)||extras.find(item=>item.id===expanded)
  useEffect(()=>{
    if(!initial||initialized.current===initial||!services.some(item=>item.id===initial)) return
    initialized.current=initial
    const el=Array.from(storyRef.current?.querySelectorAll<HTMLButtonElement>('[data-comic-service]')||[]).find(el=>el.dataset.comicService===initial)
    el?.scrollIntoView({block:'center',behavior:'auto'})
    trigger.current=el||null
    setExpanded(initial)
  },[initial,services])
  useEffect(()=>{
    const el=dialog.current
    if(!el) return
    if(active && !el.open) el.showModal()
    else if(!active && el.open) el.close()
    if(!active) return
    const original=document.body.style.overflow
    document.body.style.overflow='hidden'
    return ()=>{document.body.style.overflow=original}
  },[active])
  useEffect(()=>{
    if(!storyRef.current||!('IntersectionObserver' in window)||window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const observer=new IntersectionObserver(entries=>{for(const entry of entries){if(entry.isIntersecting){(entry.target as HTMLElement).dataset.entered='true';observer.unobserve(entry.target)}}},{threshold:.2})
    storyRef.current.querySelectorAll('[data-scene]').forEach(el=>observer.observe(el))
    return ()=>observer.disconnect()
  },[])
  function closeDetails(){
    if(standalone){
      spotlightRouter.replace('/')
      return
    }
setExpanded('');trigger.current?.focus({preventScroll:true})}
  function panel(scene:Scene,wide:boolean,index:number){
    const service=scene.service?(services.find(item=>item.id===scene.service)||extras.find(item=>item.id===scene.service)):undefined
    return <article key={scene.id} className={s.panel} data-scene={scene.id} data-tone={scene.tone} data-side={scene.side} data-wide={wide?'true':'false'} aria-label={scene.alt}>
      <div className={s.panelInner} data-candy-card="">
        <div className={s.illustration} style={{'--art-ratio':`${scene.w}/${scene.h}`} as CSSProperties}>
          <Image className={s.sceneArt} src={scene.id === "office" ? "/images/candy-services-comic-v4/office-integrated.webp" : artPath(scene.id)} alt={scene.alt} width={scene.w} height={scene.h} sizes={wide?'(max-width: 650px) 96vw, 740px':'(max-width: 650px) 96vw, 760px'} preload={index===0}/>
          {scene.id==='insurance'&&<p className={s.plotCaption}>{scene.narration}</p>}
          {!wide&&!['visa'].includes(scene.id)&&scene.quote&&<p className={`${s.bubble} ${s.sceneBubble}`}>{scene.quote}</p>}

{scene.id === 'office' && (
  <svg
    className={s.shopfrontLogo}
    viewBox="0 0 1536 1024"
    preserveAspectRatio="xMidYMin slice"
    role="img"
    aria-label="MadrasTrails"
  >
    <image
      href={logo}
      width="2352"
      height="464"
      preserveAspectRatio="none"
      transform="matrix(.275,-.045,0,.245,740,207)"
    />
  </svg>
)}

        </div>
        <div className={s.lettering}>
          {scene.narration&&scene.id!=='insurance'&&<p className={s.narration}>{scene.narration}</p>}
          {(wide||['visa'].includes(scene.id))&&scene.quote&&<p className={`${s.bubble} ${scene.id==='visa'?s.reaction:''}`}>{scene.quote}</p>}
          {service&&<button className={s.serviceAction} type="button" data-comic-service={service.id} aria-haspopup="dialog" aria-controls="comic-service-dialog" onClick={e=>{trigger.current=e.currentTarget;setExpanded(service.id)}}>
            <span className={s.serviceTitle}>{displayName[service.id]||service.name}</span>{wideNotes[scene.id]&&<span className={s.wideNote}>{wideNotes[scene.id]}</span>}<span className={s.openMark} aria-hidden="true">Explore <span>→</span></span><span className={s.srOnly}> — explore service details</span>
          </button>}
        </div>
      </div>
    </article>
  }

  const serviceDialog = (
    <dialog id="comic-service-dialog" className={s.dialog} ref={dialog} onClose={closeDetails} onClick={e=>{if(e.target===e.currentTarget) dialog.current?.close()}} aria-labelledby="comic-detail-title">
      {active&&<ServiceDetails active={active} asHeading={standalone} onClose={()=>dialog.current?.close()}/>}
    </dialog>
  )

  if(standalone){
    return <div className={`${s.comic} ${s.spotlight}`}>
      {serviceDialog}
    </div>
  }

  return <div className={s.comic}>
    <header className={s.mast}>
      <div className={s.issue}><b>MADRASTRAILS COMICS</b><span>VOL. 01 / THE TRAVEL EDITION</span></div>
      <div className={s.titleWrap}><p className={s.present}>MADRASTRAILS PRESENTS</p><h1><span>THE GREAT</span> <strong>GETAWAY!</strong></h1><p className={s.deck}>One traveller. One trip. Everything sorted.</p></div>
      <div className={s.teaser}>A little leave.<br/><b>A lot of life.</b><i>Scroll to start the story ↓</i></div>
    </header>
    <p className={s.readHint}>Select a service to see how we can help.</p>
    <section ref={storyRef} className={s.story} aria-label="The Great Getaway — an illustrated travel story">
      {rows.map((row,i)=><div className={`${s.comicRow} ${row.length===2?s.pair:s.wide}`} key={row[0].id} data-row={i}>
        {row.map(scene=>panel(scene,row.length===1,i))}
      </div>)}
    </section>
    <section className={s.ending}><div><p>THE END? NOT QUITE.</p><h2>Your story starts here.</h2><span>Neenga travel pannunga. We’ll help with the details.</span></div><Link href="/plan" className={s.cta}>LET’S PLAN YOUR TRIP <span aria-hidden="true">→</span></Link></section>
    <p className={s.note}>An illustrated fictional journey. Visa decisions, insurance coverage and claims, exchange rates and availability remain subject to the relevant authorities, providers and policy terms.</p>
    {serviceDialog}
  </div>
}


export function ServiceDetails({
 active,onClose,titleId='comic-detail-title',asHeading=false
}:{
 active:Service;
 onClose:()=>void;
 titleId?:string;
 asHeading?:boolean
}){
 const Heading=asHeading?'h1':'h2'
 return (<div className={s.details}>
        <div className={s.detailHead}><p className={s.detailKicker}>MADRASTRAILS · TRAVEL SERVICES</p><Heading id={titleId}>{active.name}</Heading><button type="button" className={s.close} onClick={()=>onClose()} aria-label="Close service details" autoFocus>×</button></div>
        <div className={s.detailBody}><p>{active.copy}</p><h3>What we can help with</h3><ul>{active.details.map(detail=><li key={detail}>{detail}</li>)}</ul><div className={s.prep}><b>Have this ready</b><p>{active.prep}</p></div><Link className={s.detailLink} href={routes[active.id]||
      `/contact?service=${encodeURIComponent(active.id)}`}>{routeLabels[active.id]||'Talk to us'} <span aria-hidden="true">→</span></Link></div>
      </div>)
}
