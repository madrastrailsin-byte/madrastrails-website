
'use client'

import { useEffect, useState, useRef } from 'react'
import {useHydrated} from '@/components/useHydrated'
import s from './CandyLeaveCalendar.module.css'
import { renderCalendarProps } from './renderCalendarProps'

const months = [["JANUARY", "New Year Getaways", "Thailand", "Island escapes", "/images/destinations/asia/thailand.webp"], ["FEBRUARY", "Romantic Escapes", "Sri Lanka", "Coastal retreats", "/images/destinations/asia/sri-lanka.webp"], ["MARCH", "Spring Awakening", "Japan", "Blossom trails", "/images/retro/seasons/japan.webp"], ["APRIL", "Spring in Bloom", "Japan", "Gardens & culture", "/images/retro/seasons/japan.webp"], ["MAY", "Alpine Adventures", "Switzerland", "Scenic mountain journeys", "/images/retro/seasons/switzerland.webp"], ["JUNE", "Island Calling", "Indonesia", "Tropical discoveries", "/images/destinations/asia/indonesia.webp"], ["JULY", "Into the Wild", "Kenya", "Safari adventures", "/images/destinations/africa/kenya.webp"], ["AUGUST", "Slow Living", "Indonesia", "Nature & wellness", "/images/destinations/asia/indonesia.webp"], ["SEPTEMBER", "Wildlife Trails", "Kenya", "Wild landscapes", "/images/destinations/africa/kenya.webp"], ["OCTOBER", "Cultural Escapes", "Vietnam", "Heritage & local flavours", ""], ["NOVEMBER", "Desert Dreams", "UAE", "Desert & city experiences", ""], ["DECEMBER", "Winter Wonders", "Finland", "Snowy escapes", "/images/destinations/europe/finland.webp"]]

const colors = [
    '#FFD744','#AED6F4','#C7E977','#F4AD86'
]

function nextSheet(current:{month:number;turn:number},step:number){
    const previous=current.month
    return {month:(previous+step+12)%12,previous,turn:current.turn+1}
}

export default function CandyLeaveCalendar() {

    const propRoot=useRef<HTMLDivElement>(null)

    useEffect(()=>{
        if(!propRoot.current) return

        return renderCalendarProps(propRoot.current,{
            ring:s.ring,
            coffee:s.coffee,
            camera:s.camera
        })
    },[])

    const hydrated = useHydrated()
    const [selection,setSheet] = useState<{ month:number; previous:number; turn:number } | null>(null)
    const month = hydrated ? new Date().getMonth() : 0
    const sheet = selection ?? {month, previous:-1, turn:0}
    const [pauseOverride,setPaused] = useState<boolean | null>(null)
    const paused = pauseOverride ?? (hydrated && window.matchMedia('(prefers-reduced-motion: reduce)').matches)
    const [hovered,setHovered] = useState(false)
    const [focused,setFocused] = useState(false)

    function change(step:number){
        setSheet(nextSheet(sheet,step))
    }

    useEffect(()=>{
        if(!hydrated || paused || hovered || focused) return
        const timer=setInterval(()=>{
          if(!document.hidden) setSheet(current=>nextSheet(current ?? {month, turn:0},1))
        },5000)
        return ()=>clearInterval(timer)
    },[hydrated,paused,hovered,focused,month])

    function page(m:number){
        const item=months[m]

        return <>
            <div className={s.month}
                style={{
                    background:colors[Math.floor(m/3)]
                }}>
                {item[0]}
            </div>

            <strong className={s.number}>
                {String(m+1).padStart(2,'0')}
            </strong>

            <div className={s.theme}>{item[1]}</div>

            <div className={s.destination}>
                {item[2]} · {item[3]}
            </div>

            <div className={s.landscape}
                style={item[4]?{
                    backgroundImage:'url("'+item[4]+'")'
                }:undefined}/>
        </>
    }

    return (
      <div ref={propRoot} className={s.scene}
        onMouseEnter={()=>setHovered(true)}
        onMouseLeave={()=>setHovered(false)}
        onFocus={()=>setFocused(true)}
        onBlur={e=>{
          if(!e.currentTarget.contains(e.relatedTarget))
            setFocused(false)
        }}>

        <div className={s.coffee} aria-hidden="true">
            <i/>
        </div>

        <div className={s.camera} aria-hidden="true">
            <i/><b/>
        </div>

        <div className={s.calendar}>
            <div className={s.back}/>
            <div className={s.stack}/>

            <div className={s.paper}>
                {page(sheet.month)}
            </div>

            {sheet.previous>=0 && (
                <div key={sheet.turn}
                    className={`${s.paper} ${s.turning}`}
                    aria-hidden="true"
                    onAnimationEnd={()=>{
                        const turn=sheet.turn
                        setSheet(current=>
                            current?.turn===turn
                            ? {...current,previous:-1}
                            : current
                        )
                    }}>
                    {page(sheet.previous)}
                </div>
            )}

            {[0,1,2].map(i=>(
                <i key={i}
                    className={s.ring}
                    style={{left:(18+i*29)+'%'}}/>
            ))}
        </div>

        <div className={s.controls}>
            <button type="button"
                aria-label="Previous month"
                onClick={()=>change(-1)}>‹</button>

            <span>{sheet.month+1} / 12</span>

            <button type="button"
                aria-label={paused?'Play calendar':'Pause calendar'}
                onClick={()=>setPaused(!paused)}>
                {paused?'▶':'Ⅱ'}
            </button>

            <button type="button"
                aria-label="Next month"
                onClick={()=>change(1)}>›</button>
        </div>

        <div className={s.caption}>
            PLAN LEAVE. PICK THE SEASON. GO PLACES!
        </div>
      </div>
    )
}
