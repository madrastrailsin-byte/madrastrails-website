"use client"
import { useEffect, useRef, useState } from 'react'
import s from './Candy.module.css'

// Original vector illustration. The route and vehicle use the same SVG coordinates.
const route = 'M 62 344 C 30 315 27 271 55 235 C 89 190 123 170 123 116 C 123 79 105 48 75 48 C 47 48 33 75 44 101 C 59 137 163 161 173 214 C 182 263 153 288 136 320 C 119 354 85 365 62 344 Z'
const lamps = [[31,302],[23,255],[51,200],[93,154],[145,104],[112,29],[44,27],[19,110],[147,168],[197,224],[172,286],[148,352]]
export default function CandyHeroStreet(){
  const wrap=useRef<HTMLDivElement>(null)
  const svg=useRef<SVGSVGElement>(null)
  const [paused,setPaused]=useState(false)
  const [reduced,setReduced]=useState(false)
  const [visible,setVisible]=useState(true)
  useEffect(()=>{
    const media=window.matchMedia('(prefers-reduced-motion: reduce)')
    const sync=()=>setReduced(media.matches)
    sync();media.addEventListener('change',sync)
    const hero=wrap.current?.closest('section')
    const observer=hero&&'IntersectionObserver' in window?new IntersectionObserver(([entry])=>setVisible(entry.isIntersecting),{threshold:0.05}):null
    if(hero)observer?.observe(hero)
    return()=>{media.removeEventListener('change',sync);observer?.disconnect()}
  },[])
  useEffect(()=>{
    const hero=wrap.current?.closest('section')
    const stop=paused||reduced||!visible
    if(hero)hero.dataset.heroPaused=String(stop)
    const scene=svg.current
    if(stop)scene?.pauseAnimations?.();else scene?.unpauseAnimations?.()
    return()=>{if(hero)delete hero.dataset.heroPaused}
  },[paused,reduced,visible])
  return <div ref={wrap} className={s.heroStreet}>
    <svg ref={svg} className={s.streetSvg} viewBox="0 0 220 400" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="candy-road-ink" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#243d83"/><stop offset="1" stopColor="#17305e"/></linearGradient>
        <linearGradient id="candy-auto-roof" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#ffe273"/><stop offset=".55" stopColor="#ffd744"/><stop offset="1" stopColor="#eba522"/></linearGradient>
        <radialGradient id="candy-street-light"><stop stopColor="#ffe89a" stopOpacity=".55"/><stop offset="1" stopColor="#ffe89a" stopOpacity="0"/></radialGradient>
      </defs>
      <g opacity=".58" fill="none" stroke="#fff3d9" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M8 64l18-9-6 19-5-7z M8 64l12 3 M181 63l15-8-5 15-4-6z M181 63l10 1"/>
        <path d="M170 32v14m-7-7h14 M201 135v13m-6-6h12 M8 374v12m-6-6h12"/>
        <path d="M10 164c9-14 22-13 24 1s-18 17-18 5" strokeDasharray="3 5"/>
      </g>
      <path d={route} fill="none" stroke="#16356e" strokeOpacity=".38" strokeWidth="44" transform="translate(2 5)"/>
      <path d={route} fill="none" stroke="#c0d7ff" strokeOpacity=".75" strokeWidth="39" strokeLinecap="round"/>
      <path d={route} fill="none" stroke="url(#candy-road-ink)" strokeWidth="34" strokeLinecap="round"/>
      <path d={route} fill="none" stroke="#ffe47c" strokeOpacity=".75" strokeWidth="1.4" strokeDasharray="7 8" strokeLinecap="round"/>
      {lamps.map(([x,y],i)=><g key={i} transform={`translate(${x} ${y})`}><circle r="15" fill="url(#candy-street-light)"/><path d="M0 9V-2Q0-6 4-6H8" fill="none" stroke="#fff3d9" strokeWidth="2.3" strokeLinecap="round"/><circle cx="8" cy="-6" r="3" fill="#ffd744"/><circle cy="9" r="2" fill="#19346b"/></g>)}
      <g transform="translate(88 246) rotate(-12)">
        <rect width="54" height="31" rx="6" fill="#c7e977" stroke="#153f3c" strokeWidth="1.6"/>
        <text x="27" y="13" fill="#153f3c" textAnchor="middle" fontSize="8" fontWeight="900" letterSpacing="1">NAMMA</text>
        <text x="27" y="24" fill="#153f3c" textAnchor="middle" fontSize="10" fontWeight="900" letterSpacing="1">MADRAS</text>
      </g>
      <g className={s.streetAuto}>
        <animateMotion dur="17s" repeatCount="indefinite" rotate="auto" path={route}/>
        <rect x="-19" y="-9" width="43" height="22" rx="9" fill="#10264d" opacity=".55" transform="translate(0 3)"/>
        <g fill="#132d31"><rect x="-15" y="-12" width="11" height="5" rx="2"/><rect x="-15" y="7" width="11" height="5" rx="2"/><rect x="17" y="-3.5" width="10" height="7" rx="3"/></g>
        <path d="M-17-10H6Q17-10 23-3V3Q17 10 6 10H-17Q-22 8-22 0T-17-10Z" fill="url(#candy-auto-roof)" stroke="#163a3a" strokeWidth="1.4"/>
        <rect x="-18" y="-7.8" width="24" height="15.6" rx="3.5" fill="#173b39"/>
        <rect x="-16" y="-5.8" width="19" height="11.6" rx="2" fill="#244f49"/>
        <path d="M8-8Q16-7 18-3V3Q16 7 8 8Z" fill="#9dd9e2" stroke="#173b39" strokeWidth="1"/>
        <path d="M10-6l6 6" stroke="#fff3d9" strokeOpacity=".75" strokeWidth="1.6"/>
        <circle cx="22" r="2.7" fill="#fff3d9"/><rect x="-22" y="-5.5" width="3" height="3" rx="1" fill="#fa6b58"/><rect x="-22" y="2.5" width="3" height="3" rx="1" fill="#fa6b58"/>
      </g>
      <text x="110" y="392" textAnchor="middle" fill="#fff3d9" fontSize="10" fontWeight="900" letterSpacing="2">CHENNAI · ON THE GO</text>
    </svg>
    {!reduced&&<button type="button" className={s.heroMotionToggle} onClick={()=>setPaused(v=>!v)} aria-label={paused?'Resume hero motion':'Pause hero motion'} title={paused?'Resume hero motion':'Pause hero motion'} aria-pressed={paused}><svg width="13" height="13" viewBox="0 0 16 16" aria-hidden="true">{paused?<path fill="currentColor" d="M4 2l10 6-10 6z"/>:<path fill="currentColor" d="M3 2h3v12H3zM10 2h3v12h-3z"/>}</svg></button>}
  </div>
}
