import type { ReactNode } from 'react'
import CandyLayout from '@/app/candy-preview/layout'
import StructuredData from '@/components/seo/StructuredData'
import { buildAgencyGraph } from '@/app/schema'

// Share Candy's navigation, motion and consent UI without its private metadata,
// and attach MadrasTrails' verified TravelAgency & WebSite JSON-LD graph.
export default function SportLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <StructuredData data={buildAgencyGraph()} />
      <CandyLayout>{children}</CandyLayout>
    </>
  )
}
