'use client'

import { Children, useEffect, useRef, useState, type ReactNode } from 'react'
import s from './Candy.module.css'

// A native scroll-snap rail on phones, with position dots. Above the phone
// breakpoint the dots are hidden and the rail keeps its usual desktop layout.
export default function CandyCarousel({ className, label, children }: {
  className: string
  label: string
  children: ReactNode
}) {
  const rail = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState(0)
  const count = Children.count(children)

  useEffect(() => {
    const el = rail.current
    if (!el) return
    let frame = 0

    function measure() {
      frame = 0
      const centre = el!.scrollLeft + el!.clientWidth / 2
      let nearest = 0
      let distance = Infinity
      Array.from(el!.children).forEach((child, index) => {
        const item = child as HTMLElement
        const gap = Math.abs(item.offsetLeft + item.offsetWidth / 2 - centre)
        if (gap < distance) { distance = gap; nearest = index }
      })
      setActive(nearest)
    }

    function schedule() {
      if (!frame) frame = requestAnimationFrame(measure)
    }

    el.addEventListener('scroll', schedule, { passive: true })
    return () => {
      el.removeEventListener('scroll', schedule)
      cancelAnimationFrame(frame)
    }
  }, [])

  function show(index: number) {
    const el = rail.current
    const item = el?.children[index] as HTMLElement | undefined
    if (!el || !item) return
    el.scrollTo({ left: item.offsetLeft - (el.clientWidth - item.offsetWidth) / 2, behavior: 'smooth' })
  }

  return (
    <>
      <div ref={rail} className={className} role="region" aria-label={label}>{children}</div>
      <div className={s.carouselDots}>
        {Array.from({ length: count }, (_, index) => (
          <button key={index} type="button" aria-label={`Show item ${index + 1} of ${count}`}
            aria-current={active === index} onClick={() => show(index)} />
        ))}
      </div>
    </>
  )
}
