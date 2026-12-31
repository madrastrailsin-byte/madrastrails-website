import type { Metadata } from 'next'
import CandyJourneys from '@/app/candy-preview/journeys/page'
import StructuredData from '@/components/seo/StructuredData'
import { buildJourneySchema, buildWebPageSchema } from '@/app/schema'
import { getPublishedJourneys } from '@/lib/candyCatalog'
import { publicMetadata, truncateDescription } from '@/lib/publicMetadata'

const baseTitle = 'International Tour Packages & Sample Itineraries'
const baseDescription =
  'Browse 70+ international sample itineraries from Chennai across Sri Lanka, Japan, Europe, UAE, Bali and beyond. Every route is customisable to your dates and pace.'

function findJourney(requested?: string | string[]) {
  if (typeof requested !== 'string' || !requested.trim()) return undefined
  return getPublishedJourneys().find(item => item.code === requested.trim())
}

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<{ journey?: string | string[] }>
}): Promise<Metadata> {
  const { journey: requested } = await searchParams
  const journey = findJourney(requested)
  if (journey) {
    const days = journey.duration ?? journey.days.length
    const route = journey.route ? ` Route: ${journey.route}.` : ''
    return publicMetadata(
      `/journeys?journey=${encodeURIComponent(journey.code)}`,
      `${journey.name} Itinerary (${days} Days) — ${journey.line}`,
      truncateDescription(
        `Explore the ${days}-day ${journey.name} sample itinerary with MadrasTrails.${route} Customise hotels, pace and experiences around you.`,
        158,
      ),
      journey.photo,
    )
  }
  return publicMetadata('/journeys', baseTitle, baseDescription)
}

export default async function JourneysPage(props: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const params = await props.searchParams
  const journey = findJourney(params.journey)
  return (
    <>
      <StructuredData
        data={
          journey
            ? buildJourneySchema(journey)
            : buildWebPageSchema({
                path: '/journeys',
                name: `${baseTitle} | MadrasTrails`,
                description: baseDescription,
                type: 'CollectionPage',
                breadcrumbs: [
                  { name: 'Home', path: '/' },
                  { name: 'Journeys', path: '/journeys' },
                ],
              })
        }
      />
      <CandyJourneys {...props} />
    </>
  )
}
