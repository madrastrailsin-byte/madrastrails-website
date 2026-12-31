import type { Metadata } from 'next'
import CandyDestinations from '@/app/candy-preview/destinations/page'
import StructuredData from '@/components/seo/StructuredData'
import { buildDestinationSchema, buildWebPageSchema } from '@/app/schema'
import { destinationKey, getPublishedDestinations } from '@/lib/destinationCatalog'
import { publicMetadata, truncateDescription } from '@/lib/publicMetadata'

const baseTitle = 'International Destination Guides & Travel Ideas'
const baseDescription =
  'Explore 100+ international destination guides on the MadrasTrails globe with local highlights, seasonal advice, visa notes and customised holiday ideas from Chennai.'

function findDestination(country?: string | string[]) {
  if (typeof country !== 'string' || !country.trim()) return undefined
  const requested = destinationKey(country)
  return getPublishedDestinations().find(destination => destination.id === requested)
}

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<{ country?: string | string[] }>
}): Promise<Metadata> {
  const { country } = await searchParams
  const item = findDestination(country)
  if (item) {
    const highlights = item.highlights.length > 0 ? ` Highlights: ${item.highlights.join(', ')}.` : ''
    const intro = item.intro || `Personalised ${item.name} travel ideas and local guidance.`
    return publicMetadata(
      `/destinations?country=${encodeURIComponent(item.id)}`,
      `${item.name} Travel Guide & Holiday Ideas`,
      truncateDescription(`${intro}${highlights} Plan your ${item.name} journey with MadrasTrails.`, 158),
      item.image,
    )
  }
  return publicMetadata('/destinations', baseTitle, baseDescription)
}

export default async function DestinationsPage(props: {
  searchParams: Promise<{ country?: string | string[]; from?: string | string[] }>
}) {
  const { country } = await props.searchParams
  const item = findDestination(country)
  return (
    <>
      <StructuredData
        data={
          item
            ? buildDestinationSchema(item)
            : buildWebPageSchema({
                path: '/destinations',
                name: `${baseTitle} | MadrasTrails`,
                description: baseDescription,
                type: 'CollectionPage',
                breadcrumbs: [
                  { name: 'Home', path: '/' },
                  { name: 'Destinations', path: '/destinations' },
                ],
              })
        }
      />
      <CandyDestinations {...props} />
    </>
  )
}
