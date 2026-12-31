
import { siteOrigin } from '@/lib/publicMetadata'
import { MADRAS_TRAILS_EMAIL, MADRAS_TRAILS_PHONE_HREF } from '@/lib/company'
import { Suspense } from 'react'
import ForexSection, { ForexSectionPlaceholder } from '@/components/ForexSection'
import Navigation from '@/components/Navigation'
import HolidayEdit from '@/components/HolidayEdit'
import Hero from '@/components/Hero'
import ServicesStrip from '@/components/ServicesStrip'
import HomeInterlude from '@/components/HomeInterlude'
import ExperiencesSection from '@/components/ExperiencesSection'
import VisaConcierge from '@/components/VisaConcierge'
import Footer from '@/components/Footer'

export const metadata = { alternates: { canonical: '/' } }

const organization = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: 'MadrasTrails',
  url: siteOrigin,
  telephone: MADRAS_TRAILS_PHONE_HREF,
  email: MADRAS_TRAILS_EMAIL,
}

export default function Home() {
  return (
    <main className="mt-homepage min-h-screen w-full overflow-x-hidden rounded-none border-0 bg-[#0D1117] shadow-none">
      <script type="application/ld+json" dangerouslySetInnerHTML={{
        __html: JSON.stringify(organization).replace(/</g, '\\u003c'),
      }} />
      <Navigation isHome />
      <Hero />
      <ServicesStrip />
      <HomeInterlude />
      <Suspense fallback={<ForexSectionPlaceholder />}>
        <ForexSection />
      </Suspense>
      <VisaConcierge />
      <ExperiencesSection />
      <HolidayEdit />

      {/* Reserved for the next discovery section */}
      <div aria-hidden="true" className="h-[400px] w-full bg-[#082629]" />

      <Footer />

    </main>
  )
}
