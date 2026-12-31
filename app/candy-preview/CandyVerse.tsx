'use client'

import { useEffect, useRef } from 'react'
import { candyTamil } from './CandyTamilFont'
import s from './CandyVerse.module.css'

export default function CandyVerse() {
  const frame = useRef<HTMLElement>(null)
  const sticker = useRef<HTMLQuoteElement>(null)

  useEffect(() => {
    const parent = frame.current
    const art = sticker.current
    if (!parent || !art) return
    let active = true
    const fit = () => {
      if (!active || !parent.clientWidth) return
      art.style.fontSize = '40px'
      const naturalWidth = art.offsetWidth
      if (naturalWidth > 0) {
        const size = Math.min(68, 40 * parent.clientWidth * .97 / naturalWidth)
        art.style.fontSize = `${size.toFixed(2)}px`
      }
    }
    const observer = new ResizeObserver(fit)
    observer.observe(parent)
    fit()
    void document.fonts.ready.then(fit)
    document.fonts.addEventListener('loadingdone', fit)
    return () => {
      active = false
      observer.disconnect()
      document.fonts.removeEventListener('loadingdone', fit)
    }
  }, [])

  return (
    <figure ref={frame} className={`${s.frame} ${candyTamil.variable}`} lang="ta" data-candy-verse="fitted-v1">
      <blockquote ref={sticker} className={s.sticker}>
        <div className={s.upper}>
          <span className={s.first}>யான் பெற்ற</span>
          <span className={s.hero}>இன்பம்</span>
        </div>
        <div className={s.lower}>பெறுக இவ்வையகம்</div>
      </blockquote>
      <figcaption className={s.credit}>— திருமூலர்</figcaption>
    </figure>
  )
}
