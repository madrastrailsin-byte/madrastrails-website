'use client'
import { useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import s from './CandyHeroShowreel.module.css'

const logo = '/images/brand/madrastrails-home-logo.png'

/* BUTTERFLY V2 */
export function CandyHeroLogo() {
  const ref = useRef<SVGSVGElement>(null)

  useEffect(() => {
    const svg = ref.current
    const hero = svg?.closest('section')
    if (!svg || !hero) return

    const media = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    )


    const flightCleanups: (() => void)[] = []

    svg.querySelectorAll('animateMotion').forEach((motion, index) => {
      const original = motion.getAttribute('path')
      if (!original) return

      const path = document.createElementNS(
        'http://www.w3.org/2000/svg', 'path'
      )
      path.setAttribute('d', original)

      const length = path.getTotalLength()
      if (!length) return

      const samples = Array.from({length: 61}, (_, i) =>
        path.getPointAtLength(length * i / 60)
      )

      const first = samples[0]
      const last = samples[samples.length - 1]

      const minX = Math.min(...samples.map(p => p.x))
      const maxX = Math.max(...samples.map(p => p.x))
      const minY = Math.min(...samples.map(p => p.y))
      const maxY = Math.max(...samples.map(p => p.y))

      const patterns = [
        [[.15,.65],[.40,.10],[.85,.35],
         [.65,.85],[.25,.40],[.05,.90],
         [.70,.65],[.95,.10],[.40,.45]],

        [[.85,.80],[.25,.90],[.10,.25],
         [.55,.05],[.95,.50],[.35,.70],
         [.65,.20],[.15,.40],[.80,.15]]
      ]

      const refresh = () => {
        const clamp = (n:number) => Math.max(0, Math.min(1,n))
        const points = [
          {x:first.x,y:first.y},
          ...patterns[index % 2].map(([x,y]) => ({
            x:minX + (maxX-minX)*clamp(x+(Math.random()-.5)*.22),
            y:minY + (maxY-minY)*clamp(y+(Math.random()-.5)*.22)
          })),
          {x:last.x,y:last.y}
        ]

        let d = `M ${first.x} ${first.y}`

        for (let i=0; i<points.length-1; i++) {
          const a = points[Math.max(0,i-1)]
          const b = points[i]
          const c = points[i+1]
          const e = points[Math.min(points.length-1,i+2)]

          d += ` C ${b.x+(c.x-a.x)/6} ${b.y+(c.y-a.y)/6},
                   ${c.x-(e.x-b.x)/6} ${c.y-(e.y-b.y)/6},
                   ${c.x} ${c.y}`
        }

        motion.setAttribute('path', d)
      }

      refresh()
      motion.addEventListener('repeatEvent', refresh)

      flightCleanups.push(() => {
        motion.removeEventListener('repeatEvent', refresh)
        motion.setAttribute('path', original)
      })
    })


    const brand = svg.closest('a')

    const particles = new Set<Animation>()
    const silverBurst = () => {
      if (media.matches) return

      const box = svg.getBoundingClientRect()

      for (let i = 0; i < 60; i++) {
        const dust = document.createElement('span')
        const size = 1 + Math.random() * 3
        const angle = Math.random() * Math.PI * 2
        const distance = 35 + Math.random() * 125

        Object.assign(dust.style, {
          position: 'fixed',
          left: `${box.left + Math.random() * box.width}px`,
          top: `${box.top + Math.random() * box.height}px`,
          width: `${size}px`,
          height: `${size}px`,
          background: '#F1F5FA',
          borderRadius: '50%',
          boxShadow: '0 0 5px #FFFFFF, 0 0 9px #C8D8F0',
          pointerEvents: 'none',
          zIndex: '9999'
        })

        document.body.appendChild(dust)

        const animation = dust.animate([
          {transform:'translate(0,0)', opacity:.95},
          {transform:`translate(${Math.cos(angle)*distance}px,
            ${Math.sin(angle)*distance+25}px) scale(.2)`,
            opacity:0}
        ], {
          duration: 2800 + Math.random()*1400,
          easing: 'cubic-bezier(.15,.35,.3,1)',
          delay: Math.random()*180,
          fill: 'both'
        })

        particles.add(animation)
        animation.onfinish = animation.oncancel = () => {
          particles.delete(animation)
          dust.remove()
        }
      }
    }

    brand?.addEventListener('click', silverBurst)

    const sync = () => {
      if (media.matches) {
        svg.setCurrentTime(0)
        svg.pauseAnimations()
      } else if (hero.dataset.heroPaused === 'true') {
        svg.pauseAnimations()
      } else {
        svg.unpauseAnimations()
      }
    }

    const observer = new MutationObserver(sync)
    observer.observe(hero, {
      attributes: true,
      attributeFilter: ['data-hero-paused']
    })

    media.addEventListener('change', sync)
    sync()

    return () => {
      particles.forEach(animation => animation.cancel())
      flightCleanups.forEach(cleanup => cleanup())
      brand?.removeEventListener('click', silverBurst)
      observer.disconnect()
      media.removeEventListener('change', sync)
    }
  }, [])

  return <span className={s.logoStage} aria-hidden="true">
    <svg ref={ref} className={s.artwork}
      viewBox="0 0 360 79" focusable="false">

      <defs>
        <mask id="candyButterflyMask"
          maskUnits="userSpaceOnUse"
          x="0" y="0" width="360" height="79">
          <rect width="360" height="79" fill="white"/>
          <rect x="69.40136054421768" y="16.137931034482758" width="11.700680272108844" height="11.724137931034482" fill="black"/><rect x="308.53401360544217" y="11.594827586206897" width="6.581632653061225" height="6.594827586206897" fill="black"/>
        </mask>

        <clipPath id="candyDot0"><rect x="69.40136054421768" y="16.137931034482758" width="11.700680272108844" height="11.724137931034482"/></clipPath><clipPath id="candyDot1"><rect x="308.53401360544217" y="11.594827586206897" width="6.581632653061225" height="6.594827586206897"/></clipPath>
      </defs>

      <g mask="url(#candyButterflyMask)"><image href={logo} x="3" y="5" width="344" height="68" className={s.staticOfficialInk}/></g>


        <g clipPath="url(#candyDot0)">
          <image href={logo} x="3" y="5" width="344" height="68" className={s.staticOfficialInk}/>
          <animate attributeName="opacity"
            dur="18s" repeatCount="indefinite"
            values="1;1;0;0;1;1"
            keyTimes="0;.1667;.20;.9467;.98;1"/>
        </g>

        <g clipPath="url(#candyDot1)">
          <image href={logo} x="3" y="5" width="344" height="68" className={s.staticOfficialInk}/>
          <animate attributeName="opacity"
            dur="18s" repeatCount="indefinite"
            values="1;1;0;0;1;1"
            keyTimes="0;.1667;.20;.9467;.98;1"/>
        </g>



        <g opacity="0">
          <animateMotion path="M 75.17857142857143 21.926724137931036
     C 55 86 148 110 235 58
     S 336 6 287 81
     S 103 105 67 51
     Q 55 30 75.17857142857143 21.926724137931036"
            dur="18s" repeatCount="indefinite"
            keyPoints="0;0;.005;.12;.31;.36;.58;.70;.92;1;1" keyTimes="0;.1667;.20;.29;.40;.51;.63;.74;.86;.9467;1" calcMode="spline" keySplines="0.25 0.25 0.75 0.75;0.25 0.25 0.75 0.75;0.25 0.25 0.75 0.75;0.25 0.25 0.75 0.75;0.25 0.25 0.75 0.75;0.25 0.25 0.75 0.75;0.25 0.25 0.75 0.75;0.25 0.25 0.75 0.75;.15 .65 .35 1;0 0 1 1" rotate="auto"/>

          <animate attributeName="opacity"
            dur="18s" repeatCount="indefinite"
            values="0;0;1;1;0;0"
            keyTimes="0;.1667;.20;.9467;.98;1"/>

          <g transform="rotate(90)">
            <g>
              <animateTransform attributeName="transform"
                type="scale" dur="18s"
                repeatCount="indefinite"
                values=".13;.13;.62;.62;.13;.13"
                keyTimes="0;.1667;.24;.90;.98;1"/>

              <g fill="#ffffff">
                <path d="M0 0 C-13 -13 -15 2 -5 4 C-13 13 -2 12 0 0Z">
                  <animateTransform attributeName="transform"
                    type="scale"
                    values="1 1;.3 1;1 1"
                    dur=".28s" repeatCount="indefinite"/>
                </path>

                <path d="M0 0 C13 -13 15 2 5 4 C13 13 2 12 0 0Z">
                  <animateTransform attributeName="transform"
                    type="scale"
                    values="1 1;.3 1;1 1"
                    dur=".28s" repeatCount="indefinite"/>
                </path>
              </g>

              <ellipse rx="1.2" ry="5.5" fill="#fff"/>

              <path d="M0 -4 Q-2 -8 -4 -8 M0 -4 Q2 -8 4 -8"
                stroke="#fff" fill="none" strokeWidth=".8"/>
            </g>
          </g>
        </g>

        <g opacity="0">
          <animateMotion path="M 311.7517006802721 14.818965517241379
     C 341 88 216 100 128 55
     S 8 17 53 83
     S 220 110 285 48
     Q 330 30 311.7517006802721 14.818965517241379"
            dur="18s" repeatCount="indefinite"
            keyPoints="0;0;.006;.19;.24;.43;.51;.76;.88;1;1" keyTimes="0;.1667;.20;.29;.40;.51;.63;.74;.86;.9467;1" calcMode="spline" keySplines="0.25 0.25 0.75 0.75;0.25 0.25 0.75 0.75;0.25 0.25 0.75 0.75;0.25 0.25 0.75 0.75;0.25 0.25 0.75 0.75;0.25 0.25 0.75 0.75;0.25 0.25 0.75 0.75;0.25 0.25 0.75 0.75;.15 .65 .35 1;0 0 1 1" rotate="auto"/>

          <animate attributeName="opacity"
            dur="18s" repeatCount="indefinite"
            values="0;0;1;1;0;0"
            keyTimes="0;.1667;.20;.9467;.98;1"/>

          <g transform="rotate(90)">
            <g>
              <animateTransform attributeName="transform"
                type="scale" dur="18s"
                repeatCount="indefinite"
                values=".13;.13;.62;.62;.13;.13"
                keyTimes="0;.1667;.24;.90;.98;1"/>

              <g fill="#ffffff">
                <path d="M0 0 C-13 -13 -15 2 -5 4 C-13 13 -2 12 0 0Z">
                  <animateTransform attributeName="transform"
                    type="scale"
                    values="1 1;.3 1;1 1"
                    dur=".28s" repeatCount="indefinite"/>
                </path>

                <path d="M0 0 C13 -13 15 2 5 4 C13 13 2 12 0 0Z">
                  <animateTransform attributeName="transform"
                    type="scale"
                    values="1 1;.3 1;1 1"
                    dur=".28s" repeatCount="indefinite"/>
                </path>
              </g>

              <ellipse rx="1.2" ry="5.5" fill="#fff"/>

              <path d="M0 -4 Q-2 -8 -4 -8 M0 -4 Q2 -8 4 -8"
                stroke="#fff" fill="none" strokeWidth=".8"/>
            </g>
          </g>
        </g>


      <text x="344" y="17" className={s.butterflyTM}>™
        <animate attributeName="opacity"
          dur="6s" repeatCount="indefinite"
          calcMode="discrete"
          values="1;0;.9;0;.4;0;1;1;0;1;1"
          keyTimes="0;.06;.08;.12;.15;.19;.23;.60;.64;.68;1"/>
      </text>
    </svg>
  </span>
}

export function CandyHeroCinema() {
  return <div className={s.approvedCinema}>
    <Image src="/images/candy/hero-camera-plane.webp" width={1400} height={1028} sizes="(max-width: 900px) 100vw, (max-width: 1600px) 65vw, 1150px" className={s.approvedArt} alt="Vintage camera airplane emerging above a Japan sunset photograph, with an overlapping Mediterranean postcard and floating clouds" loading="eager" fetchPriority="high" />
  </div>
}
export function CandyHeroMotionControl(){
  const ref=useRef<HTMLButtonElement>(null)
  const [paused,setPaused]=useState(false)
  useEffect(()=>{
    const hero=ref.current?.closest('section')
    if(!hero)return
    hero.dataset.heroPaused=String(paused)
    return()=>{delete hero.dataset.heroPaused}
  },[paused])
  return <button ref={ref} type="button" className={s.pause} onClick={()=>setPaused(v=>!v)} aria-label={paused?'Resume hero motion':'Pause hero motion'} aria-pressed={paused} title={paused?'Resume motion':'Pause motion'}>{paused?'▶':'Ⅱ'}</button>
}
