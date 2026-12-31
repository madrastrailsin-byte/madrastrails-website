import CandyVisualStandard from './CandyVisualStandard'
import CandyMassHomeArrow from './CandyMassHomeArrow'
import CandyEditorialMotion from './CandyEditorialMotion'
import type { ReactNode } from 'react'
import s from './CandyRoom.module.css'

export default function CandyRoom({ theme, label, children }: { theme: 'story' | 'services' | 'contact' | 'destinations' | 'experiences' | 'holidays' | 'journeys' | 'seasons'; label: string; children: ReactNode }) {
  return <main data-candy-standard="true" className={`${s.room} ${s[theme]}`} aria-label={label} data-candy-editorial data-candy-room={theme}>{theme !== "journeys" && <CandyVisualStandard/>}
    <CandyEditorialMotion/>
    {theme !== 'contact' && <CandyMassHomeArrow className={s.returnHome} href={theme==="seasons"?"/?returnFrom=seasons#chasing-seasons":"/"}/>}
    {children}

    <footer className={s.footer} data-candy-closing=""><span>MADE IN MADRAS. MADE FOR THE WORLD.</span><small>© {new Date().getFullYear()} MadrasTrails</small></footer>
  </main>
}
