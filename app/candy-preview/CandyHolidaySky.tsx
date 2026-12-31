
'use client'

import { useEffect, useRef } from 'react'
import s from './Candy.module.css'
import { renderHolidayBalloons } from './renderHolidayBalloons'

const balloons = [
  ['#CE4935','#EFB94D','#A83E2E'],
  ['#D77B90','#F4CEB6','#B94764'],
  ['#277C83','#E8C16B','#315A88'],
  ['#759A4B','#E7CF83','#477C66'],
  ['#86659D','#E7A458','#654B82']
]

export default function CandyHolidaySky() {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (ref.current) renderHolidayBalloons(ref.current)
  }, [])


  useEffect(() => {
    const el = ref.current
    const section = el?.closest('section')
    if (!el || !section) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    function move(e: PointerEvent) {
      const r = section!.getBoundingClientRect()
      el!.style.setProperty('--skyX',
        ((e.clientX-r.left)/r.width-.5)*20+'px')
      el!.style.setProperty('--skyY',
        ((e.clientY-r.top)/r.height-.5)*15+'px')
    }

    function reset() {
      el!.style.setProperty('--skyX','0px')
      el!.style.setProperty('--skyY','0px')
    }

    section.addEventListener('pointermove',move)
    section.addEventListener('pointerleave',reset)

    return () => {
      section.removeEventListener('pointermove',move)
      section.removeEventListener('pointerleave',reset)
    }
  }, [])

  return (
    <div ref={ref} className={s.holidaySky} aria-hidden="true">

      {balloons.map(([color, stripe, shade], i) => (
        <div key={i} className={s.escapeBalloon}>

<canvas className={s.balloonRender} width={280} height={420}/>
<svg viewBox="0 0 100 150">
  <defs>
    <linearGradient id={'balloonFill'+i}>
      <stop stopColor={shade}/>
      <stop offset=".25" stopColor={color}/>
      <stop offset=".45" stopColor={stripe}/>
      <stop offset=".72" stopColor={color}/>
      <stop offset="1" stopColor={shade}/>
    </linearGradient>

    <linearGradient id={'balloonLight'+i}
      x1="0" y1="0" x2=".8" y2="1">
      <stop stopColor="#FFFFFF" stopOpacity=".48"/>
      <stop offset=".45" stopColor="#FFFFFF" stopOpacity="0"/>
      <stop offset="1" stopColor="#351C19" stopOpacity=".22"/>
    </linearGradient>

    <linearGradient id={'basket'+i} x2="1" y2="1">
      <stop stopColor="#E8BA73"/>
      <stop offset="1" stopColor="#99602D"/>
    </linearGradient>

    <clipPath id={'balloonPattern'+i}>
      <path d="M5 47C5 -10 95 -10 95 47
        C95 75 73 99 61 113H39
        C27 99 5 75 5 47Z"/>
    </clipPath>
</defs>

  <path d="M5 47C5 -10 95 -10 95 47
    C95 75 73 99 61 113H39
    C27 99 5 75 5 47Z"
    fill={'url(#balloonFill'+i+')'}/>

  <path d="M32 5C10 38 19 76 39 113H45
    C27 77 25 34 43 2Z"
    fill={stripe}/>

  <path d="M51 1C39 36 40 84 47 113H55
    C62 83 64 36 51 1Z"
    fill={color}/>

  <path d="M67 5C89 38 80 76 60 113H55
    C73 77 75 34 57 2Z"
    fill={stripe}/>

  <path d="M5 47C5 -10 95 -10 95 47
    C95 75 73 99 61 113H39
    C27 99 5 75 5 47Z"
    fill={'url(#balloonLight'+i+')'}/>

  <g fill="none" stroke={shade} strokeWidth=".65" opacity=".4">
    <path d="M29 7Q4 51 40 113"/>
    <path d="M44 1Q25 55 47 113"/>
    <path d="M57 1Q75 55 54 113"/>
    <path d="M72 7Q96 51 61 113"/>
  </g>


  <g clipPath={'url(#balloonPattern'+i+')'}>
    {i === 1 && <>
      <path d="M0 42Q50 65 100 42V54
        Q50 77 0 54Z" fill="#FFD744"/>
      <path d="M0 68Q50 91 100 68V76
        Q50 99 0 76Z" fill="#FFF3D9"/>
    </>}
    {i === 2 && <>
      <path d="M0 35L50 61 100 35V49
        L50 75 0 49Z" fill="#FFD744"/>
    </>}
    {i === 3 && <>
      <path d="M0 53Q50 74 100 53V65
        Q50 86 0 65Z" fill="#176F65"/>
    </>}
    {i === 4 && <>
      <path d="M0 27L50 50 100 27V42
        L50 65 0 42Z" fill="#F9CF32"/>
      <path d="M0 65L50 88 100 65V75
        L50 98 0 75Z" fill="#F868A8"/>
    </>}
  </g>

<path d="M39 113H61L58 119H42Z" fill={shade}/>

  <path d="M42 119L44 133M58 119L56 133"
    stroke="#684B32" strokeWidth="1.5"/>

  <rect x="39" y="131" width="22" height="15"
    rx="3" fill={'url(#basket'+i+')'}
    stroke="#80512F" strokeWidth="1"/>

  <path d="M42 135H58M42 139H58M42 143H58
    M46 133V145M53 133V145"
    stroke="#FFE0A2" strokeWidth=".8" opacity=".7"/>
</svg>

        </div>
      ))}

      {[0,1,2].map(i => (
        <div key={i} className={s.escapeCloud}>

<canvas data-holiday-cloud="true" className={s.cloudRender} width={360} height={160}/>
<svg viewBox="0 0 180 80">
  <defs>
    <radialGradient id={'cloudLight'+i} cx=".35" cy=".15" r=".95">
      <stop stopColor="#FFFEF6"/>
      <stop offset=".6" stopColor="#FFF0D5"/>
      <stop offset="1" stopColor="#DFC5A2"/>
    </radialGradient>
  </defs>

  <g fill={'url(#cloudLight'+i+')'}>
    <ellipse cx="41" cy="51" rx="33" ry="22"/>
    <ellipse cx="77" cy="36" rx="36" ry="29"/>
    <ellipse cx="114" cy="43" rx="31" ry="25"/>
    <ellipse cx="144" cy="56" rx="29" ry="17"/>
    <ellipse cx="90" cy="60" rx="76" ry="15"/>
  </g>
</svg>

        </div>
      ))}

    </div>
  )
}
