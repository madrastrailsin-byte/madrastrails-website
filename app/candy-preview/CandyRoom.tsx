import Link from 'next/link'
import CandyVisualStandard from './CandyVisualStandard'
import CandyMassHomeArrow from './CandyMassHomeArrow'
import CandyEditorialMotion from './CandyEditorialMotion'
import type { ReactNode } from 'react'
import s from './CandyRoom.module.css'

const roomDirectoryLinks = [
  ['Destinations', '/destinations'],
  ['Journeys', '/journeys'],
  ['Holidays', '/holidays'],
  ['Experiences', '/experiences'],
  ['Services', '/services'],
  ['Seasons', '/seasons'],
  ['Travel Desk', '/travel-desk'],
  ['Our Story', '/our-story'],
  ['Plan a Trip', '/plan'],
  ['Contact', '/contact'],
  ['Privacy', '/privacy-policy'],
  ['Terms', '/terms-and-conditions'],
  ['Refunds', '/cancellation-and-refund-policy'],
] as const

export default function CandyRoom({ theme, label, children }: { theme: 'story' | 'services' | 'contact' | 'destinations' | 'experiences' | 'holidays' | 'journeys' | 'seasons'; label: string; children: ReactNode }) {
  return <main data-candy-standard="true" className={`${s.room} ${s[theme]}`} aria-label={label} data-candy-editorial data-candy-room={theme}>{theme !== "journeys" && <CandyVisualStandard/>}
    <CandyEditorialMotion/>
    {theme !== 'contact' && <CandyMassHomeArrow className={s.returnHome} href={theme==="seasons"?"/?returnFrom=seasons#chasing-seasons":"/"}/>}
    {children}

    <footer className={s.footer} data-candy-closing="">
      <span>MADE IN MADRAS. MADE FOR THE WORLD.</span>
      <nav aria-label="Site directory" style={{ display: 'flex', flexWrap: 'wrap', gap: '8px 14px', fontSize: '11px', fontWeight: 700, opacity: 0.9 }}>
        {roomDirectoryLinks.map(([text, href]) => (
          <Link key={href} href={href} style={{ textDecoration: 'underline', textUnderlineOffset: '3px' }}>{text}</Link>
        ))}
      </nav>
      <small>© {new Date().getFullYear()} MadrasTrails</small>
    </footer>
  </main>
}
