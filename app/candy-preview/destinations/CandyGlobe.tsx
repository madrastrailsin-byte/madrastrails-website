'use client'

import {useEffect,useEffectEvent,useMemo,useRef,useState} from 'react'
import coordinates from './CandyGlobeCoordinates'
import {createDiorama} from './CandyDiorama'
import s from './CandyGlobe.module.css'
import type {Destination} from './DestinationStudio'

type Pair=[number,number]
type Vec=[number,number,number]
const coords=coordinates as Record<string,Pair>
const rad=Math.PI/180
const chennai:Pair=[13.0827,80.2707]
const aliases:Record<string,string>={turkey:'turkiye',uae:'unitedarabemirates',usa:'unitedstates',unitedstatesofamerica:'unitedstates',uk:'unitedkingdom',czechrepublic:'czechia',republicofkorea:'southkorea',koreasouth:'southkorea'}
export function coordinate(id:string):Pair|undefined{return coords[aliases[id]||id]}
const vec=([lat,lon]:Pair):Vec=>[Math.cos(lat*rad)*Math.cos(lon*rad),Math.sin(lat*rad),Math.cos(lat*rad)*Math.sin(lon*rad)]
const dot=(a:Vec,b:Vec)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2]
const wrap=(v:number)=>((v+180)%360+360)%360-180

// CANDY REFINEMENT 01B / Geographic continent labels
const continents: {name:string;point:Pair}[] = [
  {name:'North America',point:[54,-105]},
  {name:'South America',point:[-17,-62]},
  {name:'Europe',point:[57,21]},
  {name:'Africa',point:[9,20]},
  {name:'Asia',point:[52,96]},
  {name:'Australia',point:[-25,134]},
  {name:'Antarctica',point:[-79,0]},
]

export default function CandyGlobe({destinations,selected,onSelect: commitCountrySelection,onGlobeLoadingChange}:{destinations:Destination[];selected:string;onSelect:(id:string)=>void;onGlobeLoadingChange?: (loading:boolean)=>void}){
 // CANDY REFINEMENT 01A / CLICK ONLY
 const markerActivation = useRef<string | null>(null)
 const onSelect = (id: string) => { if (markerActivation.current === id) { markerActivation.current = null; commitCountrySelection(id) } }

 const canvas=useRef<HTMLCanvasElement>(null),stage=useRef<HTMLDivElement>(null),route=useRef<SVGPathElement>(null),home=useRef<HTMLSpanElement>(null)
 // CANDY V12

 const continentNodes=useRef<Record<string,HTMLSpanElement|null>>({})
 const hovered=useRef<string|null>(null)

 const keyboardPin=useRef(false)
 const manualPause=useRef(false)
 const [motionPaused,setMotionPaused]=useState(false)
 const pins=useRef<Record<string,HTMLButtonElement|null>>({}),selectedRef=useRef(selected),spinRef=useRef(!selected),focus=useRef<Pair>([14,66]),view=useRef<Pair>([14,66]),drag=useRef<{x:number;y:number}|null>(null),moving=useRef(true)
 const [spin,setSpin]=useState(!selected),[error,setError]=useState(false),[ready,setReady]=useState(false)
 const pinItems=useMemo(()=>destinations.filter(d=>Boolean(coordinate(d.id))),[destinations])
 const reportReady=useEffectEvent(()=>onGlobeLoadingChange?.(false))
 // CANDY COUNTRY HOP V1 — only the actual selectable catalogue, in alphabetical order.
 const candyStops = Array.from(new Map(pinItems.map(item => [item.id, item] as const)).values())
   .sort((a,b) => a.name.localeCompare(b.name,'en',{sensitivity:'base'}) || a.id.localeCompare(b.id,'en'))
 const candyStopIndex = candyStops.findIndex(item => item.id === selected)
 const candyStopAt = (direction: -1 | 1) => candyStops.length ? candyStops[
   candyStopIndex < 0 ? (direction === 1 ? 0 : candyStops.length-1) :
   (candyStopIndex + direction + candyStops.length) % candyStops.length
 ] : undefined
 const candyHop = (direction: -1 | 1) => {
   const next = candyStopAt(direction)
   if (!next || next.id === selected) return
   // Deliberate button activation, not marker hover; the normal selected-country effect handles focus.
   hovered.current = null
   commitCountrySelection(next.id)
 }

 const pinData=useRef(pinItems)
 useEffect(()=>{
   pinData.current=[...pinItems].sort((a,b)=>Number(b.id===selected)-Number(a.id===selected))
 },[pinItems,selected])
 useEffect(()=>{
   selectedRef.current=selected

   const p=coordinate(selected)

   if(p){
     focus.current=p
     moving.current=true
   }
 },[selected])
 useEffect(()=>{
  const c=canvas.current,el=stage.current;if(!c||!el)return
  let disposed=false,frame=0
  let candyFailed=false,candyRevealFrames=0,candyRevealed=false
  let world:ReturnType<typeof createDiorama>|null=null
  const reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const fail=()=>{if(!disposed&&!candyFailed){candyFailed=true;window.clearTimeout(candyWatchdog);setError(true);setReady(false);cancelAnimationFrame(frame);reportReady()}}
  let candyWatchdog=window.setTimeout(fail,20000)
  const watchVisibility=()=>{
    window.clearTimeout(candyWatchdog)
    if(!document.hidden&&!candyRevealed&&!candyFailed)candyWatchdog=window.setTimeout(fail,20000)
  }
  if(document.hidden)watchVisibility()
  document.addEventListener('visibilitychange',watchVisibility)
  const lost=(e:Event)=>{e.preventDefault();fail()}
  c.addEventListener('webglcontextlost',lost)
  const img=new window.Image()
  let last=0,lastProjection=''

   function render(now:number){if(disposed||candyFailed||!world||!c||!el)return;const dt=Math.min(50,last?now-last:16);last=now

    if(!drag.current&&!hovered.current){
      if(moving.current){
        const [a,b]=focus.current
        const k=reduce?1:Math.min(1,dt*.009)

        view.current=[
          view.current[0]+(a-view.current[0])*k,
          wrap(view.current[1]+wrap(b-view.current[1])*k)
        ]

        if(
          Math.abs(a-view.current[0])+
          Math.abs(wrap(b-view.current[1]))<.03
        )moving.current=false

      }else if(
        !reduce&&!manualPause.current&&!keyboardPin.current
      ){
        view.current[1]=wrap(
          view.current[1]-dt*.0038
        )

        focus.current=[...view.current]
      }
    }

    const running=
      !reduce&&!manualPause.current&&
      !keyboardPin.current&&!hovered.current&&
      !drag.current&&!moving.current

    if(spinRef.current!==running){
      spinRef.current=running
      setSpin(running)
    }

    // A paused or focused globe has no new projection to paint. Keep
    // handling input and resize, without rewriting every marker each frame.
    const size=el.clientWidth
    const signature=[...view.current,size,selectedRef.current].join('/')
    if(candyRevealed && !running && lastProjection===signature){
      frame=requestAnimationFrame(render)
      return
    }
    lastProjection=signature
    const [lat,lon]=view.current.map(v=>v*rad),front=vec(view.current),right:Vec=[-Math.sin(lon),0,Math.cos(lon)],north:Vec=[-Math.sin(lat)*Math.cos(lon),Math.cos(lat),-Math.sin(lat)*Math.sin(lon)]
    const radius=.87
    try{world.render(view.current,radius,size,spinRef.current&&!reduce?dt/1000:0)}catch(e){console.warn("Candy globe render failed",e);fail();return}

    const project=(v:Vec,scale=1)=>({x:50+dot(v,right)*50*radius*scale,y:50-dot(v,north)*50*radius*scale,z:dot(v,front)})
    const put=(node:HTMLElement|null|undefined,p:Pair)=>{if(!node)return;const q=project(vec(p),world!.surfaceRadius(p)+.016);node.style.left=q.x+'%';node.style.top=q.y+'%';node.style.visibility=q.z>.15?'visible':'hidden';if(node instanceof HTMLButtonElement)node.tabIndex=q.z>.15?0:-1}
    const occupied:{x:number;y:number}[]=[];const chosen=selectedRef.current
    const pinGap=5.2
    for(const item of pinData.current){
      const p=coordinate(item.id),node=pins.current[item.id];if(!p||!node)continue
      const q=project(vec(p),world.surfaceRadius(p)+.016)
      const visible=q.z>.15 && !occupied.some(o=>Math.hypot(o.x-q.x,o.y-q.y)<pinGap) && !world.markerOccluded(p)
      if(visible){node.style.left=q.x+'%';node.style.top=q.y+'%'}
      const visibility=visible?'visible':'hidden'
      if(node.style.visibility!==visibility)node.style.visibility=visibility
      if(node.tabIndex!==(visible?0:-1))node.tabIndex=visible?0:-1
      if(visible)occupied.push(q)
      else if(hovered.current===item.id)hovered.current=null
    }
    for(const continent of continents){
      const node=continentNodes.current[continent.name];if(!node)continue
      const q=project(vec(continent.point),world.surfaceRadius(continent.point)+.016)
      node.style.left=q.x+'%';node.style.top=q.y+'%'
      node.style.visibility=q.z>.24?'visible':'hidden'
    }
    put(home.current,chennai)
    if(route.current){const p=coordinate(chosen);let path='';if(p){const a=vec(chennai),b=vec(p),angle=Math.acos(Math.max(-1,Math.min(1,dot(a,b))));const startRadius=world.surfaceRadius(chennai)+.016,endRadius=world.surfaceRadius(p)+.016;let open=false;for(let i=0;i<=64;i++){const t=i/64,den=Math.sin(angle);const v:Vec=den>.0001?a.map((n,j)=>(n*Math.sin((1-t)*angle)+b[j]*Math.sin(t*angle))/den) as Vec:a;const q=project(v,startRadius*(1-t)+endRadius*t+Math.sin(t*Math.PI)*.11);if(q.z>.06){path+=(open?' L':' M')+q.x.toFixed(2)+' '+q.y.toFixed(2);open=true}else open=false}}route.current.setAttribute('d',path)}
    if(!candyRevealed){
      if(size>0) candyRevealFrames++
      else candyRevealFrames=0
      if(candyRevealFrames>=2){
        candyRevealed=true
        window.clearTimeout(candyWatchdog)
        reportReady()
      }
    }
    frame=requestAnimationFrame(render)
   }
   img.onload=()=>{if(disposed||candyFailed)return;try{
     world=createDiorama(c,img)
     setReady(true)
     frame=requestAnimationFrame(render)
   }catch(e){console.warn('Candy diorama could not initialize',e);fail()}}
   img.onerror=fail
   img.src='/images/candy-globe/terrain.png'
   return()=>{disposed=true;document.removeEventListener('visibilitychange',watchVisibility);window.clearTimeout(candyWatchdog);cancelAnimationFrame(frame);img.onload=null;img.onerror=null;c.removeEventListener('webglcontextlost',lost);world?.dispose()}
 },[])
 const toggle=()=>{
    manualPause.current=!manualPause.current
    setMotionPaused(manualPause.current)
 }
 return <div className={s.globeArea} data-spinning={spin}>
  <div ref={stage} className={s.stage}
      data-candy-country-pins={pinItems.length}
      data-candy-country-catalogue={destinations.length}
      data-candy-country-ids={pinItems.map(item=>item.id).join(',')}

      onPointerLeave={()=>{
        hovered.current=null
      }}>
   <div className={s.shadow} aria-hidden="true"/>
   <button type="button" className={s.countryHop} data-candy-country-step="previous"
     aria-label={`Previous country${candyStopAt(-1) ? `: ${candyStopAt(-1)?.name}` : ''}`}
     title={candyStopAt(-1)?.name ?? 'Previous country'} disabled={candyStops.length < 2 || (!ready && !error)}
     onClick={()=>candyHop(-1)}>
     <svg viewBox="0 0 32 32" aria-hidden="true" focusable="false"><path d="M19 7 10 16 19 25" fill="none" stroke="currentColor" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
     <span>PREV</span>
   </button>
   <button type="button" className={s.countryHop} data-candy-country-step="next"
     aria-label={`Next country${candyStopAt(1) ? `: ${candyStopAt(1)?.name}` : ''}`}
     title={candyStopAt(1)?.name ?? 'Next country'} disabled={candyStops.length < 2 || (!ready && !error)}
     onClick={()=>candyHop(1)}>
     <svg viewBox="0 0 32 32" aria-hidden="true" focusable="false"><path d="M13 7 22 16 13 25" fill="none" stroke="currentColor" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
     <span>NEXT</span>
   </button>

   <canvas ref={canvas} className={s.sphere} aria-hidden="true" onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);drag.current={x:e.clientX,y:e.clientY};spinRef.current=false;setSpin(false);moving.current=false}} onPointerMove={e=>{if(!drag.current)return;view.current=[Math.max(-85,Math.min(85,view.current[0]+(e.clientY-drag.current.y)*.28)),wrap(view.current[1]-(e.clientX-drag.current.x)*.28)];focus.current=[...view.current];drag.current={x:e.clientX,y:e.clientY}}} onPointerUp={()=>{drag.current=null}} onPointerCancel={()=>{drag.current=null}} onLostPointerCapture={()=>{drag.current=null}}/>
   {ready&&!error&&<>{continents.map(continent=><span key={continent.name} ref={node=>{continentNodes.current[continent.name]=node}} className={s.continentLabel} aria-hidden="true">{continent.name}</span>)}<svg className={s.routes} viewBox="0 0 100 100" aria-hidden="true"><path ref={route} fill="none" stroke="#ffdb53" strokeWidth=".44" className={s.flightRoute} strokeLinecap="round"/></svg><span ref={home} className={s.chennai} aria-label="Chennai">MAA</span>{pinItems.map(item=><button ref={node=>{pins.current[item.id]=node}} key={item.id} type="button" className={s.pin} data-selected={item.id===selected} aria-label={`Explore ${item.name}`} aria-pressed={item.id===selected} onPointerEnter={e=>{
      if(e.pointerType==='touch')return

      hovered.current=item.id
    }}
    onPointerLeave={()=>{
      if(hovered.current===item.id){
        hovered.current=null
      }
    }}
    onFocus={e=>{
      keyboardPin.current=
        e.currentTarget.matches(':focus-visible')
    }}
    onBlur={()=>{keyboardPin.current=false}}
    onClick={event => {
    const originalClick: import('react').MouseEventHandler<HTMLButtonElement> = ()=>onSelect(item.id)
    markerActivation.current = item.id
    try {
     originalClick(event)
     // Some versions only focus a marker on click because hover already selected it.
     // An actual, non-cancelled marker activation must commit the country as well.
     if(markerActivation.current === item.id && !event.defaultPrevented) onSelect(item.id)
    } finally { markerActivation.current = null }
   }}><span>{item.name}</span></button>)}</>}
   {(!ready||error)&&<div className={s.globeStatus}>{error?'Globe unavailable on this device. Choose a country from the guide.':'Preparing the world…'}</div>}
  </div>
  <button
      type="button"
      className={s.keyboardMotion}
      onClick={toggle}
      disabled={error||!ready}
    >
      {motionPaused?'Resume globe motion':'Pause globe motion'}
    </button>
 </div>
}
