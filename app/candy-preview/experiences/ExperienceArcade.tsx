'use client'

import { useEffect, useRef, useState } from 'react'
import {useSearchParams} from 'next/navigation'
import Image from 'next/image'
import Link from 'next/link'
import { experiencePhotos } from './ExperiencePhotos'
import s from './ExperienceArcade.module.css'
import CandyTopJoystick from './CandyTopJoystick'

type World = {
  title: string; line: string; tone: string; intro: string;
  ideas: readonly string[]; places: string;
}
const keys = ['wild','island','mountain','culture','food','adventure','luxury','city'] as const
const labels = ['Into the wild','Island time','Mountain air','Culture & heritage','Good taste','Adventure','Luxury & wellness','City escapes']
const subtitles = ['Safari · Wildlife · Nature','Beaches · Resorts · Coastal escapes','Scenic rides · Alpine views','History · Landmarks · Local stories','Food trails · Markets · Local life','Hikes · Outdoor activities · Thrills','Premium stays · Spa · Relaxation','Skylines · Shopping · Local life']

export default function ExperienceArcade({worlds}:{worlds:readonly World[]}) {
  function candyTopMoveV2(direction:'left'|'right'|'up'|'down') {
    if(!worlds.length)return;
    const grid=document.querySelector<HTMLElement>('.'+s.arcade+' .'+s.grid);
    const columns=grid?Math.max(1,window.getComputedStyle(grid).gridTemplateColumns.trim().split(/\s+/).filter(Boolean).length):4;
    const step=direction==='left'?-1:direction==='right'?1:direction==='up'?-columns:columns;
    setChoice(previous=>previous===null?(step<0?worlds.length-1:0):((previous+step)%worlds.length+worlds.length)%worlds.length);
    setOpened(null);
  }

  const params = useSearchParams()
  const initial = () => {
    const saved=params.get('experience')
    const mood=(params.get('mood')||'').toLowerCase()

    let index=keys.findIndex(key=>key===saved)

    if(index<0&&mood){
      if(/safari|wild|nature/.test(mood))index=0
      else if(/slow|relax|beach|island|romance/.test(mood))index=1
      else if(/mountain|snow/.test(mood))index=2
      else if(/culture|heritage/.test(mood))index=3
      else if(/food|taste/.test(mood))index=4
      else if(/adventure|thrill/.test(mood))index=5
      else if(/luxury|wellness/.test(mood))index=6
      else if(/city|shopping/.test(mood))index=7
    }

    return index>=0 && index<worlds.length ? index : null
  }
  const [choice,setChoice] = useState<number|null>(initial)
  const [opened,setOpened] = useState<number|null>(()=>params.get('openExperience')==='1'?choice:null)
  const detail = useRef<HTMLElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const scene = useRef<HTMLDivElement>(null)
  const buttons = useRef<(HTMLButtonElement|null)[]>([])
  const active = opened === null ? null : worlds[opened]
  useEffect(() => {
    const el=stage.current
    if (!el) return
    const footer=el.closest('main')?.querySelector('footer') || el.closest('main')?.parentElement?.querySelector('footer')
    const syncArcadeFooter=()=>{
      const height=footer?.getBoundingClientRect().height
      if (height && height>0) el.parentElement?.style.setProperty('--arcade-footer',`${Math.ceil(height)}px`)
    }
    syncArcadeFooter()
    const observer=typeof ResizeObserver!=='undefined' && footer ? new ResizeObserver(syncArcadeFooter) : null
    if (observer && footer) observer.observe(footer)
    window.addEventListener('resize',syncArcadeFooter)
    return ()=>{observer?.disconnect();window.removeEventListener('resize',syncArcadeFooter)}
  },[opened])
  function slideTo(target: HTMLElement | null) {
    target?.scrollIntoView({block:'start',behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})
  }
  useEffect(() => {
    if (opened === null) return
    const frame = requestAnimationFrame(() => {
      detail.current?.focus({preventScroll:true})
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      scene.current?.scrollIntoView({block:'start',behavior:reduced?'auto':'smooth'})
    })
    return () => cancelAnimationFrame(frame)
  }, [opened])
  function explore() {
    if (choice === null) return
    if (opened === choice) {
      detail.current?.focus({preventScroll:true})
      slideTo(scene.current)
    } else {
      setOpened(choice)
    }
  }
  function close() {
    setOpened(null)
    if (choice !== null) buttons.current[choice]?.focus({preventScroll:true})
    slideTo(stage.current)
  }
  return <section className={s.arcade}
      data-candy-experience={choice===null?'':keys[choice]}
      data-candy-experience-open={opened!==null?'1':'0'} data-world-open={opened!==null} aria-label="The world unlocked">
    <div className={s.arcadeStage} ref={stage}>
    <header className={s.mast}>
      <p className={s.kicker}>THE MADRASTRAILS EXPERIENCE CLUB</p>
      <div className={s.headline}>
        <div className={s.admit}>
          <small>HOLIDAY MODE</small>
          <b>LEAVE POTACHA?<br/>PICK YOUR VIBE!</b>
        </div>
        <div className={s.titleBlock}>
          <h1 className={s.massHeading}><strong className={s.massTitle}>THE WORLD UNLOCKED.</strong></h1>
        </div>
          <CandyTopJoystick move={candyTopMoveV2}/>

<></>
</div>
    </header>
    <div className={s.grid} aria-label="Select an experience">
      {worlds.map((w,i) => <button type="button" className={s.world} data-candy-card="" data-tone={w.tone} key={w.title} aria-pressed={choice===i} aria-label={`${labels[i]} — ${subtitles[i]}`} onClick={()=>{setChoice(i);setOpened(null)}} ref={el=>{buttons.current[i]=el}}>
        <div className={s.photo}>
          {experiencePhotos[keys[i]] ? <Image src={experiencePhotos[keys[i]]!} alt={`${labels[i]} travel experience — ${w.places}`} fill sizes="(max-width: 650px) 45vw, (max-width: 1000px) 45vw, 24vw"/> : <span className={s.photoFallback}>{w.title}</span>}
        </div>
        <span className={s.selection} aria-hidden="true">{String(i+1).padStart(2,'0')}</span>
        <div className={s.label}><strong>{labels[i]}</strong><small>{subtitles[i]}</small></div>
      </button>)}
    </div>
    <div className={s.actionRow}>

      <div className={s.controlDock}>

        <div className={s.goDock}><button className={s.start} type="button" disabled={choice===null} onClick={explore} aria-expanded={active!==null}>PICK YOUR EXPERIENCE <span aria-hidden="true">→</span></button></div>
      </div>
    </div>
    </div>
    {active && opened!==null && <div className={s.detailViewport} ref={scene}><section className={s.detail} data-tone={active.tone} ref={detail} tabIndex={-1} aria-label={active.title} key={active.title}>
      <div className={s.worldCinema}>
        <div className={s.detailPhoto}>{experiencePhotos[keys[opened]] ? <Image src={experiencePhotos[keys[opened]]!} alt={`${labels[opened]} travel scenery — ${active.places}`} fill sizes="100vw"/> : <span className={s.photoFallback}>{active.title}</span>}</div>
        <div className={s.worldScreenTop}>
          <span>THE MADRASTRAILS EXPERIENCE CLUB</span>
          <button type="button" className={s.close} onClick={close}>BACK TO WORLDS ×</button>
        </div>
        <div className={s.worldHeadline}>
          <div className={s.worldChapter}>WORLD {String(opened+1).padStart(2,'0')} / {String(worlds.length).padStart(2,'0')}</div>
          <h2>{labels[opened]}</h2>
          <p>{active.intro}</p>
        </div>
      </div>
      <div className={s.worldFieldNotes}>
        <div className={s.worldActivities}>
          <h3>ENNA PANNA POROM?</h3>
          <ul>{active.ideas.map((idea,i)=><li key={idea}><span aria-hidden="true">{String(i+1).padStart(2,'0')}</span>{idea}</li>)}</ul>
        </div>
        <div className={s.worldPlaces}>
          <h3>ENGA POLAM?</h3>
          <div>{active.places.split('·').map(place=><span key={place}>{place.trim()}</span>)}</div>
        </div>
        <div className={s.worldAction}>
          <p>Indha vibe pudichirukka?</p>
          <Link className={s.plan} data-candy-action="" href={`/plan?experience=${opened===null?'':keys[opened]}`}>PLAN MY<br/>ESCAPE <span aria-hidden="true">→</span></Link>
        </div>
        <p className={s.notice}>Experience ideas are illustrative. Availability, safety requirements and suitability vary by destination, operator and traveller.</p>
        <nav className={s.worldNavigation} aria-label="Browse experiences">
          <button type="button" onClick={()=>{const n=(opened-1+worlds.length)%worlds.length;setChoice(n);setOpened(n)}}>← {labels[(opened-1+worlds.length)%worlds.length]}</button>
          <div className={s.worldProgress}>{worlds.map((world,i)=><button key={world.title} type="button" aria-label={`Explore ${labels[i]}`} aria-pressed={opened===i} onClick={()=>{setChoice(i);setOpened(i)}}>{String(i+1).padStart(2,'0')}</button>)}</div>
          <button type="button" onClick={()=>{const n=(opened+1)%worlds.length;setChoice(n);setOpened(n)}}>{labels[(opened+1)%worlds.length]} →</button>
        </nav>
      </div>
    </section></div>}
  </section>
}
