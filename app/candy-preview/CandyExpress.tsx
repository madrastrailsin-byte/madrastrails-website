'use client'

import { useEffect, useRef, useState } from 'react'
import s from './Candy.module.css'

export default function CandyExpress() {
  const [paused, setPaused] = useState(false)
  const [inView, setInView] = useState(true)
  const [pageVisible, setPageVisible] = useState(true)
  const root = useRef<HTMLElement>(null)

  useEffect(() => {
    const section = root.current
    if (!section) return

    const syncVisibility = () => setPageVisible(document.visibilityState === 'visible')
    syncVisibility()
    document.addEventListener('visibilitychange', syncVisibility)

    const observer = 'IntersectionObserver' in window
      ? new IntersectionObserver(([entry]) => setInView(entry.isIntersecting))
      : null
    if (observer) observer.observe(section)

    return () => {
      observer?.disconnect()
      document.removeEventListener('visibilitychange', syncVisibility)
    }
  }, [])

  return (
    <aside ref={root} className={s.express}
      aria-label="MadrasTrails Travel Club" data-candy-doodle-surface="true">

      <div className={s.expressLabel}>
        <span>CHANGE OF SCENERY</span>
        <button type="button"
        className={s.expressPause}
        aria-label={paused ? "Play motion" : "Pause motion"}
        title={paused ? "Play motion" : "Pause motion"}
        onClick={() => setPaused(p => !p)}>
        <span aria-hidden="true" className={paused ? s.expressPlayIcon : s.expressPauseIcon} />
      </button>
      </div>

      <div className={s.expressViewport}>
        <div className={s.expressTrack}
          style={{
            animationPlayState: paused || !inView || !pageVisible ? 'paused' : 'running'
          }}>
          {[0,1].map(i => (
            <div key={i} className={s.expressGroup}
              aria-hidden={i === 1}>
              <strong>SAME ROUTINE?</strong>
              <b>✳</b>
              <em>DIFFERENT ROUTE</em>
              <b>✳</b>
              <strong>MADRAS TO EVERYWHERE</strong>
              <b>✳</b>
            </div>
          ))}
        </div>
      </div>





</aside>
  )
}
