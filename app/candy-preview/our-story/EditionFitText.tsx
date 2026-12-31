
'use client'

import { useEffect, useRef } from 'react'
import s from './MadrasHQ.module.css'

type Props = {
  text: string
  grow?: number
  stretch?: number
  kinetic?: boolean
}

export default function EditionFitText({
  text,
  grow = 1.18,
  stretch = 1.25,
  kinetic = false
}: Props) {

  const host = useRef<HTMLSpanElement>(null)
  const ink = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const container = host.current
    const lettering = ink.current

    if (!container || !lettering) return

    let active = true
    let frame = 0

    function fit() {
      if (!active || !container || !lettering) return

      const available = container.clientWidth - 2

      if (available <= 0) return

      lettering.style.fontSize = ''
      lettering.style.transform = 'none'

      const base = parseFloat(
        getComputedStyle(container).fontSize
      )

      const natural = lettering.getBoundingClientRect().width

      if (!natural || !base) return

      const size = base * Math.min(
        grow,
        available / natural
      )

      lettering.style.fontSize = `${size}px`

      const measured =
        lettering.getBoundingClientRect().width

      if (measured > 0) {
        const scale = Math.min(
          stretch,
          available / measured
        )

        lettering.style.transform =
          `scaleX(${scale})`
      }
    }

    function schedule() {
      if (!active) return
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(fit)
    }

    let previousWidth = -1

    const observer = new ResizeObserver(() => {
      const width = container.clientWidth

      if (width !== previousWidth) {
        previousWidth = width
        schedule()
      }
    })

    observer.observe(container)

    document.fonts.ready.then(schedule)

    window.addEventListener('resize', schedule)

    schedule()

    return () => {
      active = false
      cancelAnimationFrame(frame)
      observer.disconnect()
      window.removeEventListener('resize', schedule)
    }

  }, [text, grow, stretch])

  return (
    <span ref={host} className={s.editionFitLine}>
      <span ref={ink} className={s.editionFitInk}>
        {kinetic ? (
          <>
            <span className={s.editionSrOnly}>{text}</span>
            <span aria-hidden="true">
              {Array.from(text).map((letter, index) => (
                <span
                  key={index}
                  className={s.editionKineticLetter}
                  style={{
                    animationDelay: `${index * 38}ms`
                  }}
                >
                  {letter === ' ' ? '\u00a0' : letter}
                </span>
              ))}
            </span>
          </>
        ) : text}
      </span>
    </span>
  )
}
