'use client'
import {trackCandy} from '../CandyAnalytics'
import {useLayoutEffect as useMasonryLayout} from 'react'
import {flushSync as flushJourneyUpdate} from 'react-dom'
import { useRef, useState } from 'react'
import Image from 'next/image'
import { CandyEditorialArt } from '../CandyEditorialArt'
import s from './CandyJourneyClub.module.css'

type Journey={code:string;name:string;line:string;tone:string;days:readonly (readonly [string,string])[];startingPrice?:number;priceBasis?:string;duration?:number;photo?:string;route?:string;sample?:boolean}
const inr = new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:0})
function price(j:Journey){return typeof j.startingPrice==='number'&&j.startingPrice>0&&j.priceBasis ? `${inr.format(j.startingPrice)} ${j.priceBasis}` : 'Price on request'}
const lengthOf=(j:Journey)=>j.duration??j.days.length
export default function CandyJourneyClub({journeys,initial}:{journeys:readonly Journey[]; initial:{quarter:number;seasonOnly:boolean;code:string;filter:string}}){
 const [active,setActive]=useState<string|null>(()=>journeys.find(item=>item.code===initial.code)?.code??null)
 const [search,setSearch]=useState('')
 const [filter,setFilter]=useState<string|null>(()=>journeys.find(item=>item.code===initial.filter)?.code??null)
 const [pickerOpen,setPickerOpen]=useState(false)
 const pickerTrigger=useRef<HTMLButtonElement>(null)
 const pickerOptions=useRef<HTMLDivElement>(null)
 const choices=journeys.filter(j=>[j.name,j.line,j.route??''].join(' ').toLowerCase().includes(search.trim().toLowerCase()))

 const [seasonQuarter,setSeasonQuarter]=useState(initial.quarter)
 const [seasonOnly,setSeasonOnly]=useState(initial.seasonOnly)
 const [marqueePaused,setMarqueePaused]=useState(false)
 const [quarterOpen,setQuarterOpen]=useState(false)
 const quarterTrigger=useRef<HTMLButtonElement>(null)

 const seasonalProgramme=[
   {label:'JAN – MAR',names:['Thailand','Sri Lanka','UAE']},
   {label:'APR – JUN',names:['Japan','Switzerland','Italy']},
   {label:'JUL – SEP',names:['Kenya','Indonesia','Tanzania']},
   {label:'OCT – DEC',names:['Vietnam','UAE','Singapore']}
 ]

 const seasonalMatches=journeys.filter(j=>{
    const text=[j.name,j.route??''].join(' ').toLowerCase()
    return seasonalProgramme[seasonQuarter].names.some(name=>{
      if(name==='UAE')return /uae|united arab emirates|dubai|abu dhabi/.test(text)
      if(name==='Indonesia')return /indonesia|bali/.test(text)
      return text.includes(name.toLowerCase())
    })
  })

  const visible=filter
    ?journeys.filter(j=>j.code===filter)
    :seasonOnly?seasonalMatches:journeys

  const seasonalText=seasonalProgramme[seasonQuarter]
   .names.map(name=>name.toUpperCase()).join('  ★  ')

 function selectFilter(code:string|null){if(code)trackCandy('journey_search',code);setSeasonOnly(false);setFilter(code);setSearch('');setPickerOpen(false);setActive(null);pickerTrigger.current?.focus({preventScroll:true})}
 const detail=useRef<HTMLElement>(null)
 const selected=journeys.find(j=>j.code===active)
 function choose(code:string){
    trackCandy('journey_view',code)
   flushJourneyUpdate(()=>setActive(code))
   requestAnimationFrame(()=>{
     detail.current?.scrollIntoView({
       behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches
         ?'instant':'smooth',
       block:'start'
     })
   })
 }

 const masonryRef=useRef<HTMLDivElement>(null)

 useMasonryLayout(()=>{
   const grid=masonryRef.current
   if(!grid)return

   const cards=Array.from(grid.children)
     .filter((el):el is HTMLElement=>el instanceof HTMLElement)

   let frame=0

   function reset(){
     delete grid!.dataset.packed
     cards.forEach(card=>{
       card.style.removeProperty('grid-row')
       card.style.removeProperty('grid-column')
     })
   }


function arrange(){
  reset()

  if(window.innerWidth<1050||cards.length<2)return

  const columns=(getComputedStyle(grid!)
    .gridTemplateColumns.match(/[0-9.]+px/g)||[]).length

  if(columns<2||columns>8)return

  grid!.dataset.packed='true'

  const next:number[]=Array.from(
    {length:columns},(_,i)=>i%2===0?1:7
  )

  cards.forEach((card,i)=>{
    card.style.gridColumn=String(i%columns+1)
  })

  const heights=cards.map(card=>
    Math.ceil(card.offsetHeight/4)
  )

  cards.forEach((card,i)=>{
    const col=next.indexOf(Math.min(...next))
    const span=Math.max(1,heights[i])

    card.style.gridColumn=String(col+1)
    card.style.gridRow=`${next[col]} / span ${span}`

    next[col]+=span+6
  })
}

   function schedule(){
     cancelAnimationFrame(frame)
     frame=requestAnimationFrame(arrange)
   }

   arrange()
   const observer=new ResizeObserver(schedule)
   cards.forEach(card=>observer.observe(card))
   window.addEventListener('resize',schedule)

   return ()=>{
     observer.disconnect()
     window.removeEventListener('resize',schedule)
     cancelAnimationFrame(frame)
     reset()
   }
 },[filter,journeys,seasonOnly,seasonQuarter])

 return <section className={s.club} data-journey-travel-poster="true" aria-label="Explore journeys">
<div className={s.journeyDoodles} aria-hidden="true"/>
   <div className={s.mast} data-journey-poster="true">
  <div className={s.posterScene}>
    <div className={s.posterHeadline}>
      <p className={s.eyebrow}>MADRASTRAILS / THE ROUTE CLUB</p>
      <h1>GOOD TRIPS.<br/><em>GREAT STORIES.</em></h1>
      <p className={s.posterIntro}>Trip podalama? Pick a route. See how your days could unfold.</p>
    </div>
    <div className={s.posterArtwork} aria-hidden="true">
      <Image src="/images/candy/journeys-travel-poster.webp" alt="" width={1187} height={411} sizes="(max-width: 850px) 100vw, 68vw" preload/>
    </div>
  </div>
  <div className={s.catalogSearch} id="journey-poster-search">{/* CANDY JOURNEY PHOTO CREDITS V1 */}<a href="/images/candy-journeys/photo-credits.html" target="_blank" rel="noreferrer" style={{fontSize:11,color:"inherit",textDecoration:"underline"}}>Photo credits</a>
     <label id="journey-picker-label">FIND YOUR NEXT TRIP</label>
     <div className={s.picker} onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget))setPickerOpen(false)}} onKeyDown={e=>{if(e.key==='Escape'){e.preventDefault();setPickerOpen(false);pickerTrigger.current?.focus()}}}>
       <button type="button" ref={pickerTrigger} className={s.pickerTrigger} aria-labelledby="journey-picker-label journey-picker-value" aria-expanded={pickerOpen} aria-controls="journey-picker-options" onClick={()=>{setSearch('');setPickerOpen(v=>!v)}}><span id="journey-picker-value">{filter?journeys.filter(j=>j.code===filter).map(j=>`${j.name} · ${j.line} · ${j.duration??j.days.length} days`)[0]:'All destinations — choose your route'}</span><span aria-hidden="true">⌄</span></button>
       {pickerOpen&&<div className={s.pickerPanel} id="journey-picker-options">
         <input autoFocus type="search" aria-label="Search destinations or routes" placeholder="Type a destination..." value={search} onChange={e=>setSearch(e.target.value)} onKeyDown={e=>{if(e.key==='ArrowDown'){e.preventDefault();pickerOptions.current?.querySelector<HTMLButtonElement>('button')?.focus()}if(e.key==='Enter'&&choices.length>0){e.preventDefault();selectFilter(choices[0].code)}}}/>
         <div className={s.pickerOptions} ref={pickerOptions}
      onKeyDown={e=>{
        if(e.key!=='ArrowDown'&&e.key!=='ArrowUp')return
        e.preventDefault()
        const buttons=Array.from(e.currentTarget.querySelectorAll<HTMLButtonElement>('button'))
        const index=buttons.indexOf(document.activeElement as HTMLButtonElement)
        if(e.key==='ArrowUp'&&index===0){
          e.currentTarget.parentElement?.querySelector<HTMLInputElement>('input')?.focus()
          return
        }
        const next=Math.max(0,Math.min(buttons.length-1,index+(e.key==='ArrowDown'?1:-1)))
        buttons[next]?.focus()
      }}>
           <button type="button" onClick={()=>selectFilter(null)}>All destinations <small>{journeys.length} journeys</small></button>
           {choices.map(j=><button type="button" key={j.code} onClick={()=>selectFilter(j.code)}><span>{j.name}<small>{j.line}</small></span><small>{lengthOf(j)} days</small></button>)}
           {!choices.length&&<p>No match. Try another destination.</p>}
         </div>
       </div>}
     </div>
     <small role="status">{visible.length} of {journeys.length} journeys
      {seasonOnly?` · Q${seasonQuarter+1} picks`:''}</small>
     {(filter||seasonOnly)&&<button className={s.resetFilter} type="button" onClick={()=>selectFilter(null)}>Show all</button>}
   </div>
  <div className={s.seasonMarquee}>
  <span className={s.attractionLabel}>
    COMING<br/>ATTRACTIONS
  </span>

  <div className={s.seasonDisplay}
       data-paused={marqueePaused}>
    <div className={s.seasonTrack}>
      <span>SEASONAL PICKS: ★ {seasonalText} ★ </span>
      <span aria-hidden="true">SEASONAL PICKS: ★ {seasonalText} ★ </span>
    </div>
  </div>

  <button type="button"
    aria-label={marqueePaused?'Play ticker':'Pause ticker'}
    onClick={()=>setMarqueePaused(v=>!v)}>
    {marqueePaused?'▶':'Ⅱ'}
  </button>

  <div className={s.quarterPicker}
  onBlur={e=>{
    if(!e.currentTarget.contains(e.relatedTarget))
      setQuarterOpen(false)
  }}
  onKeyDown={e=>{
    if(e.key==='Escape'){
      setQuarterOpen(false)
      quarterTrigger.current?.focus()
    }
  }}>
  <button type="button"
    ref={quarterTrigger}
    aria-label="Choose travel season"
    aria-expanded={quarterOpen}
    aria-controls="journey-quarter-options"
    onClick={()=>setQuarterOpen(v=>!v)}>
    {seasonalProgramme[seasonQuarter].label}
    <span aria-hidden="true">⌄</span>
  </button>

  {quarterOpen&&
    <div className={s.quarterOptions}
         id="journey-quarter-options">
      {seasonalProgramme.map((item,i)=>
        <button type="button" key={i}
          aria-pressed={seasonQuarter===i}
          onClick={()=>{
            setSeasonQuarter(i)
            setSeasonOnly(true)
            setFilter(null)
            setActive(null)
            setQuarterOpen(false)
            quarterTrigger.current?.focus()
          }}>
          {item.label}
        </button>
      )}
    </div>
  }
</div>
</div>
</div>
<section className={s.detail} id="candy-journey-detail" hidden={!selected} ref={detail} aria-live="polite" aria-label="Selected itinerary">
     {selected ? <><div className={s.detailTop} data-tone={selected.tone}><div><p className={s.eyebrow}>YOUR ROUTE / {Math.max(0,lengthOf(selected)-1)} NIGHTS · {lengthOf(selected)} DAYS</p><h2 id="candy-selected-journey-title" tabIndex={-1}>{selected.name}</h2><p>{selected.line} · {price(selected)}</p></div><button type="button" onClick={()=>{
      const code=selected.code
      setActive(null)
      requestAnimationFrame(()=>{
        const button=Array.from(document.querySelectorAll<HTMLButtonElement>('[data-journey-code]')).find(el=>el.dataset.journeyCode===code)
        button?.focus({preventScroll:true})
        button?.scrollIntoView({block:'center',behavior:'instant'})
      })
    }}>Close itinerary</button></div>
       {selected.route&&<p className={s.selectedRoute}>{selected.route}</p>}{selected.days.length?<ol className={s.days}>{selected.days.map(([place,copy],i)=><li key={i}><span className={s.dayNumber}><small>Day</small><b>{String(i+1).padStart(2,'0')}</b></span><div><h3>{place}</h3><p>{copy}</p></div></li>)}</ol>:<p className={s.selectedRoute}>This is a route overview. Contact our team for a complete day-by-day itinerary tailored to your dates and interests.</p>}

<div className={s.routeEnquiry}>
    <div>
        <strong>YOUR TRIP. YOUR STYLE.</strong>
        <p>Make this journey yours.</p>
    </div>
    <a href={`/plan?${new URLSearchParams({
      journey:selected.code,
      destination:selected.name,
      days:String(lengthOf(selected)),
      journeyName:selected.line,
      route:selected.route??''
    }).toString()}`}>{selected.days.length?'PLAN THIS JOURNEY →':'REQUEST DETAILED ITINERARY →'}</a>
</div>
<p className={s.notice}>Illustrative itinerary. Starting rates, where shown, are indicative catalogue rates and not a live quotation. Airfare quoted separately. Visa and statutory charges additional. Availability, travel dates, transfers, taxes and final inclusions require confirmation.</p></> : null}
   </section>
<div className={s.gallery}
       data-candy-journey-active={active??''}
       data-candy-journey-filter={filter??''}
       data-candy-journey-quarter={seasonQuarter+1}
       data-candy-journey-season-only={seasonOnly?'1':'0'} ref={masonryRef} aria-label="Available sample journeys">{visible.map(j=><article className={s.cover} data-candy-card="" key={j.code} data-tone={j.tone} data-active={active===j.code}>
     <div className={s.coverArt}>{j.photo?<div className={s.catalogPhoto}><Image src={j.photo} alt={`${j.name} travel inspiration`} fill sizes="(max-width: 850px) 90vw, 25vw"/></div>:<>{j.sample?<div className={s.typeCover}><small>ROUTE INSPIRATION</small><b>{j.name}</b><span>{j.line}</span></div>:<CandyEditorialArt name={j.code} label={j.name}/>}</>}<span className={s.number}>{String(journeys.indexOf(j)+1).padStart(2,'0')}</span><span className={s.duration}>{Math.max(0,lengthOf(j)-1)}N / {lengthOf(j)}D</span></div>
     <div className={s.coverBody}>
 {j.photo==='/images/candy-journeys/jordan-petra.jpg'&&
   <small className={s.photoCredit}>
     Photo: <a href="https://commons.wikimedia.org/wiki/File:Treasury_at_Petra,_Jordan.jpg"
       target="_blank" rel="noopener noreferrer">Anne Dirkse</a>
     {' · '}<a href="https://creativecommons.org/licenses/by-sa/4.0/"
       target="_blank" rel="noopener noreferrer">CC BY-SA 4.0</a>
     {' · Cropped for display'}
   </small>}
 {j.photo==='/images/candy-journeys/oman-muttrah.jpg'&&
   <small className={s.photoCredit}>
     Photo: <a href="https://commons.wikimedia.org/wiki/File:Aerial_view_of_the_coastline_of_Muttrah.jpg"
       target="_blank" rel="noopener noreferrer">Izeberg007 · CC0</a>
   </small>}
<small>{j.sample?`SAMPLE JOURNEY · ${j.line}`:j.line}</small><h2>{j.name}</h2>{j.route&&<p className={s.routeLine}>{j.route}</p>}<div className={s.price}><span>STARTING COST</span><strong>{price(j)}</strong></div><button type="button" aria-expanded={active===j.code} aria-controls="candy-journey-detail" data-journey-code={j.code} onClick={()=>{
      choose(j.code)
      requestAnimationFrame(()=>{
        document.getElementById('candy-selected-journey-title')?.focus({preventScroll:true})
      })
    }}>{active===j.code?'Viewing journey':j.days.length?'View itinerary':'View route overview'}</button></div>
   </article>)}</div>



<aside className={s.customTrip}>
  <div>
    <h2>MENU-LA ILLAIYA? CHEF-KITTA SOLLUNGA!</h2>
    <p>Unga style-la oru trip design panniduvom!</p>
  </div>
  <a href="/contact">
    <strong>CUSTOMIZE MY TRIP</strong>
    <span aria-hidden="true">→</span>
  </a>
</aside>

 </section>
}
