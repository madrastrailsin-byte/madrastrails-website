import type { Metadata } from 'next'
import { destinationKey, getPublishedDestinations } from '@/lib/destinationCatalog'
import { publicMetadata } from '@/lib/publicMetadata'

const baseTitle = 'Explore International Destinations'
const baseDescription =
  'Explore the MadrasTrails globe for destination guides, local highlights, seasonal travel advice and personalised holiday ideas.'

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<{ country?: string | string[] }>
}): Promise<Metadata> {
  const { country } = await searchParams
  if (typeof country === 'string' && country.trim()) {
    const requested = destinationKey(country)
    const item = getPublishedDestinations().find(destination => destination.id === requested)
    if (item) {
      const highlights = item.highlights.length > 0 ? ` Highlights: ${item.highlights.join(', ')}.` : ''
      const intro = item.intro || `Personalised ${item.name} travel ideas and local guidance.`
      return publicMetadata(
        `/destinations?country=${encodeURIComponent(item.id)}`,
        `${item.name} Travel Guide & Holiday Ideas`,
        `${intro}${highlights} Plan your ${item.name} journey with MadrasTrails.`,
        item.image,
      )
    }
  }
  return publicMetadata('/destinations', baseTitle, baseDescription)
}

export { default } from '@/app/candy-preview/destinations/page'
