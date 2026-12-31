import Link from 'next/link'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Page Not Found | MadrasTrails',
  description: 'The page you are looking for could not be found. Explore destinations, sample itineraries and travel services on MadrasTrails.',
  robots: { index: false, follow: true },
}

const recoveryLinks = [
  { href: '/', label: 'Home' },
  { href: '/destinations', label: 'Destinations' },
  { href: '/journeys', label: 'Journeys' },
  { href: '/holidays', label: 'Holidays' },
  { href: '/services', label: 'Services' },
  { href: '/plan', label: 'Plan a Trip' },
  { href: '/contact', label: 'Contact Us' },
] as const

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-[#071B24] px-6 py-16 text-center text-[#FAFAF9]">
      <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#FFD744]">
        MadrasTrails · 404
      </p>
      <h1 className="mt-4 max-w-2xl text-4xl font-bold tracking-tight sm:text-6xl">
        Looks like this route took a detour.
      </h1>
      <p className="mt-4 max-w-xl text-base leading-relaxed text-white/75">
        The page you requested does not exist or may have moved. Pick a destination below to continue planning your journey.
      </p>
      <nav
        aria-label="Explore MadrasTrails"
        className="mt-8 flex max-w-2xl flex-wrap items-center justify-center gap-3"
      >
        {recoveryLinks.map(link => (
          <Link
            key={link.href}
            href={link.href}
            className="rounded-full border border-[#FFD744]/50 bg-[#0D4C5C] px-5 py-2.5 text-sm font-semibold text-[#FAFAF9] transition-colors hover:bg-[#FFD744] hover:text-[#071B24] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFD744]"
          >
            {link.label}
          </Link>
        ))}
      </nav>
    </main>
  )
}
