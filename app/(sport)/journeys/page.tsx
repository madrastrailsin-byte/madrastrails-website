import type { Metadata } from 'next'
import { getPublishedJourneys } from '@/lib/candyCatalog'
import { publicMetadata } from '@/lib/publicMetadata'
import { metadata as content } from '@/app/candy-preview/journeys/page'

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<{ journey?: string | string[] }>
}): Promise<Metadata> {
  const { journey: requested } = await searchParams
  if (typeof requested === 'string' && requested.trim()) {
    const journey = getPublishedJourneys().find(item => item.code === requested.trim())
    if (journey) {
      const days = journey.duration ?? journey.days.length
      const route = journey.route ? ` Route: ${journey.route}.` : ''
      return publicMetadata(
        `/journeys?journey=${encodeURIComponent(journey.code)}`,
        `${journey.name} Itinerary (${days} Days) — ${journey.line}`,
        `Explore the ${days}-day ${journey.name} sample itinerary with MadrasTrails.${route} Customise hotels, pace and experiences around you.`,
        journey.photo,
      )
    }
  }
  return publicMetadata('/journeys', String(content.title), String(content.description))
}

export { default } from '@/app/candy-preview/journeys/page'
