'use client'
import { useEffect, useRef, useState } from 'react'
import { candyTamil } from './CandyTamilFont'
import s from './Candy.module.css'

const scenes: {kind:'video'|'photo';src:string}[] = [{"kind": "video", "src": "/videos/hero-resort-av1.mp4"}, {"kind": "photo", "src": "/images/destinations/italy/italy-amalfi-coast-optimized.webp"}, {"kind": "video", "src": "/videos/hero-resort-test.mp4"}, {"kind": "photo", "src": "/images/destinations/japan/japan-mount-fuji-sunrise.webp"}, {"kind": "video", "src": "/videos/plan-journey/optimized/screen-1-destination.mp4"}, {"kind": "photo", "src": "/images/destinations/asia/indonesia.webp"}, {"kind": "video", "src": "/videos/contact/hero.mp4"}, {"kind": "photo", "src": "/images/destinations/turkiye/turkey.webp"}, {"kind": "video", "src": "/videos/hero-optimized-720p.mp4"}, {"kind": "photo", "src": "/images/destinations/greece/greece-mykonos-hero.webp"}, {"kind": "photo", "src": "/images/destinations/africa/kenya.webp"}]
const poster = "/images/destinations/italy/italy-amalfi-coast-optimized.webp"

export default function CandyServiceCinema(){
  const frame=useRef<HTMLDivElement>(null)
  const title=useRef<HTMLDivElement>(null)
  const video=useRef<HTMLVideoElement>(null)
  const [index,setIndex]=useState(0)
  const [visible,setVisible]=useState(false)
  const [started,setStarted]=useState(false)
  const [paused,setPaused]=useState(false)
  const [reduced,setReduced]=useState(false)
  const scene=scenes[index]
  const [background,setBackground]=useState(false)
  const playing=visible&&!paused&&!reduced&&!background
  const showVideo=scene.kind==='video'&&!reduced&&(started||playing)
  useEffect(()=>{
    const media=window.matchMedia('(prefers-reduced-motion: reduce)')
    const update=()=>{setReduced(media.matches);setBackground(document.hidden)}
    document.addEventListener('visibilitychange',update)
    update();media.addEventListener('change',update)
    const observer=new IntersectionObserver(([entry])=>setVisible(entry.intersectionRatio>=.2),{threshold:.2})
    if(frame.current)observer.observe(frame.current)
    return()=>{observer.disconnect();document.removeEventListener('visibilitychange',update);media.removeEventListener('change',update)}
  },[])
  useEffect(()=>{
    if(!playing)return
    const timer=window.setTimeout(()=>setIndex(i=>(i+1)%scenes.length),scene.kind==='video'?6500:4300)
    return()=>window.clearTimeout(timer)
  },[playing,index,scene.kind])
  useEffect(()=>{
    if(!video.current)return
    if(playing)void video.current.play().catch(()=>{})
    else video.current.pause()
  },[playing,index,showVideo])
  useEffect(()=>{
    const el=title.current
    if(!el)return
    let live=true
    const fit=()=>{
      if(!live||!el.clientWidth)return
      el.style.fontSize='64px'
      const spans=Array.from(el.querySelectorAll('span'))
      const width=Math.max(1,...spans.map(span=>span.getBoundingClientRect().width))
      el.style.fontSize=`${Math.min(64,64*(el.clientWidth-5)/width).toFixed(2)}px`
    }
    const observer=new ResizeObserver(fit);observer.observe(el)
    fit();void document.fonts.ready.then(fit)
    return()=>{live=false;observer.disconnect()}
  },[])
  return <>
    <div ref={frame} className={s.serviceCinemaFrame} data-playing={playing}>
      <div className={s.serviceCinemaScreen}>
        {showVideo ? <video key={scene.src} ref={video} src={scene.src} poster={poster} muted playsInline loop preload="none" aria-hidden="true" onPlay={()=>setStarted(true)} onError={()=>setIndex(i=>(i+1)%scenes.length)}/> : <img key={scene.src} src={scene.kind==='photo'?scene.src:poster} alt="Curated international destination and resort scenery" decoding="async" loading="lazy"/>}
      </div>
      <div className={s.serviceCinemaCaption}><span>THE GOOD STUFF</span><button type="button" onClick={()=>setPaused(p=>!p)} aria-label={paused?'Play travel reel':'Pause travel reel'} disabled={reduced}>{paused?'▶':'Ⅱ'}</button></div>
    </div>
    <div className={`${s.serviceCinemaCopy} ${candyTamil.variable}`} data-playing={playing}>

      <p>Thoughtfully planned holidays, premium stays and every little detail taken care of.</p>
    </div>
  </>
}
