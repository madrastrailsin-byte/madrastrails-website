'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { ArrowRight, ArrowUpRight, BookOpen, Compass, Globe, Headphones, MapPin, Plane, Sparkles, Ticket } from 'lucide-react'
import s from './Candy.module.css'

const primary = [
  ['Services', '/services', '#F5A3BC', '#762448', Headphones],
  ['Destinations', '/destinations', '#C7E977', '#214735', Globe],
  ['Experiences', '/experiences', '#FF9271', '#672C21', Sparkles],
  ['Journeys', '/journeys', '#A9D2F4', '#214C82', MapPin],
] as const

const more = [
  ['Our Story', '/our-story', '#FFD744', '#153F3C', BookOpen],
  ['Holidays', '/holidays', '#F5A3BC', '#762448', Plane],
  ['Travel Desk', '/travel-desk', '#C7E977', '#214735', Ticket],
  ['Contact Us', '/contact', '#FFF3DA', '#153F3C', Compass],
] as const

export default function CandyNav() {
  const [open, setOpen] = useState(false)
  const shell = useRef<HTMLDivElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!open) return

    function escape(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setOpen(false)
        trigger.current?.focus()
      }
    }

    function outside(event: PointerEvent) {
      if (!shell.current?.contains(event.target as Node)) {
        setOpen(false)
      }
    }

    document.addEventListener('keydown', escape)
    document.addEventListener('pointerdown', outside)

    return () => {
      document.removeEventListener('keydown', escape)
      document.removeEventListener('pointerdown', outside)
    }
  }, [open])

  return (
    <div className={s.navShell} ref={shell}>
      <nav className={s.desktopNav}
        aria-label="Main navigation">
        {primary.map(([title, href]) => <Link key={href} href={href}>{title}</Link>)}
      </nav>

      <button ref={trigger}
        type="button"
        className={s.menuTrigger}
        aria-expanded={open}
        aria-controls={open ? 'candy-megamenu' : undefined}
        onClick={() => setOpen(v => !v)}>
        {open ? 'CLOSE' : 'EXPLORE'}
        <span aria-hidden="true">{open ? '×' : '☰'}</span>
      </button>

      {open && (
        <div id="candy-megamenu" className={s.megaMenu}>
          <h2>MORE TO <em>EXPLORE</em></h2>

          <nav className={s.megaGrid}
            aria-label="Explore MadrasTrails">
            {[...more, ...primary].map(([title,href,color,ink,Icon],i) => (
              <Link key={href} href={href}
                className={i >= more.length ? s.mobileMenuOnly : undefined}
                onClick={() => setOpen(false)}
                style={{
                  backgroundColor: color,
                  color: ink
                }}>
                <span className={s.megaTileArt} aria-hidden="true">
                  <span><Icon size={17} /></span>
                  <ArrowUpRight size={15} />
                </span>
                <strong>{title}</strong>
              </Link>
            ))}
          </nav>

          <Link className={s.megaCta}
            href="/plan"
            onClick={() => setOpen(false)}>
            LET&apos;S PLAN YOUR ESCAPE
            <ArrowRight size={17} aria-hidden="true" />
          </Link>
        </div>
      )}
    </div>
  )
}
