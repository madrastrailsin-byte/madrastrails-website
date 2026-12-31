import type { ReactNode } from 'react'
import './team.css'
import SessionGuard from './SessionGuard'
import { Outfit } from 'next/font/google'

export const dynamic = 'force-dynamic'

const teamOutfit = Outfit({
  subsets: ['latin'],
  weight: ['300', '400', '500'],
  variable: '--font-team-outfit',
  display: 'swap'
})

export default function TeamLayout({
  children,
}: {
  children: ReactNode
}) {
  return <div className={`team-workspace ${teamOutfit.variable}`}><SessionGuard />{children}</div>
}
