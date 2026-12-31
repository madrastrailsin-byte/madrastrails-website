import type { MetadataRoute } from 'next'
import {
  CATALOG_DATES,
  experienceWorlds,
  getExperienceImage,
  getPublishedJourneys,
  getSeasonImages,
  holidayStyles,
  homeEditorialImages,
  homeReelVideos,
  ourStoryImages,
  seasonQuarters,
  serviceSpotlightCatalog,
  travelDeskTools,
  uniquePublicAssets,
} from '@/lib/candyCatalog'
import { getDestinationImages, getPublishedDestinations } from '@/lib/destinationCatalog'
import { siteOrigin } from '@/lib/publicMetadata'

function absoluteUrl(path: string): string {
  const href = new URL(path, siteOrigin).href
  if (/[&<>"']/.test(href)) {
    throw new Error(`Unsafe XML character in sitemap URL: ${href}`)
  }
  return href
}

function absoluteImages(paths: ReadonlyArray<string | null | undefined>): string[] | undefined {
  const urls = uniquePublicAssets(paths).map(absoluteUrl)
  return urls.length > 0 ? urls : undefined
}

export default function sitemap(): MetadataRoute.Sitemap {
  const destinations = getPublishedDestinations()
  const journeys = getPublishedJourneys()

  const coreRoutes: MetadataRoute.Sitemap = [
    {
      url: absoluteUrl('/'),
      lastModified: CATALOG_DATES.site,
      changeFrequency: 'weekly',
      priority: 1,
      images: absoluteImages(homeEditorialImages),
      videos: homeReelVideos.map(video => ({
        title: video.title,
        thumbnail_loc: absoluteUrl(video.thumbnail),
        description: video.description,
        content_loc: absoluteUrl(video.contentPath),
        family_friendly: 'yes',
      })),
    },
    {
      url: absoluteUrl('/destinations'),
      lastModified: CATALOG_DATES.destinations,
      changeFrequency: 'weekly',
      priority: 0.95,
      images: absoluteImages(destinations.flatMap(getDestinationImages)),
    },
    {
      url: absoluteUrl('/journeys'),
      lastModified: CATALOG_DATES.journeys,
      changeFrequency: 'weekly',
      priority: 0.95,
      images: absoluteImages(journeys.map(journey => journey.photo)),
    },
    {
      url: absoluteUrl('/holidays'),
      lastModified: CATALOG_DATES.holidays,
      changeFrequency: 'weekly',
      priority: 0.9,
      images: absoluteImages(holidayStyles.map(style => style.photo)),
    },
    {
      url: absoluteUrl('/experiences'),
      lastModified: CATALOG_DATES.experiences,
      changeFrequency: 'weekly',
      priority: 0.9,
      images: absoluteImages(experienceWorlds.map(world => getExperienceImage(world.key))),
    },
    {
      url: absoluteUrl('/services'),
      lastModified: CATALOG_DATES.services,
      changeFrequency: 'monthly',
      priority: 0.9,
      images: absoluteImages(
        serviceSpotlightCatalog.flatMap(service => [service.image, service.secondaryImage]),
      ),
    },
    {
      url: absoluteUrl('/seasons'),
      lastModified: CATALOG_DATES.seasons,
      changeFrequency: 'monthly',
      priority: 0.85,
      images: absoluteImages([
        '/images/our-story/editorial/chennai.webp',
        ...seasonQuarters.flatMap(getSeasonImages),
      ]),
    },
    {
      url: absoluteUrl('/travel-desk'),
      lastModified: CATALOG_DATES.visaDesk,
      changeFrequency: 'monthly',
      priority: 0.85,
      images: absoluteImages(travelDeskTools.map(tool => tool.image)),
    },
    {
      url: absoluteUrl('/plan'),
      lastModified: CATALOG_DATES.site,
      changeFrequency: 'monthly',
      priority: 0.9,
    },
    {
      url: absoluteUrl('/our-story'),
      lastModified: CATALOG_DATES.site,
      changeFrequency: 'monthly',
      priority: 0.8,
      images: absoluteImages(ourStoryImages),
    },
    {
      url: absoluteUrl('/contact'),
      lastModified: CATALOG_DATES.site,
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: absoluteUrl('/privacy-policy'),
      lastModified: CATALOG_DATES.legal,
      changeFrequency: 'yearly',
      priority: 0.3,
    },
    {
      url: absoluteUrl('/terms-and-conditions'),
      lastModified: CATALOG_DATES.legal,
      changeFrequency: 'yearly',
      priority: 0.3,
    },
    {
      url: absoluteUrl('/cancellation-and-refund-policy'),
      lastModified: CATALOG_DATES.legal,
      changeFrequency: 'yearly',
      priority: 0.3,
    },
  ]

  const destinationRoutes: MetadataRoute.Sitemap = destinations.map(item => ({
    url: absoluteUrl(`/destinations?country=${encodeURIComponent(item.id)}`),
    lastModified: CATALOG_DATES.destinations,
    changeFrequency: 'monthly',
    priority: 0.85,
    images: absoluteImages(getDestinationImages(item)),
  }))

  const journeyRoutes: MetadataRoute.Sitemap = journeys.map(journey => ({
    url: absoluteUrl(`/journeys?journey=${encodeURIComponent(journey.code)}`),
    lastModified: CATALOG_DATES.journeys,
    changeFrequency: 'monthly',
    priority: journey.code.startsWith('CAT-') || !journey.sample ? 0.85 : 0.75,
    images: absoluteImages([journey.photo]),
  }))

  const holidayRoutes: MetadataRoute.Sitemap = holidayStyles.map(style => ({
    url: absoluteUrl(`/holidays?style=${encodeURIComponent(style.id)}`),
    lastModified: CATALOG_DATES.holidays,
    changeFrequency: 'monthly',
    priority: 0.8,
    images: absoluteImages([style.photo]),
  }))

  const experienceRoutes: MetadataRoute.Sitemap = experienceWorlds.map(world => ({
    url: absoluteUrl(`/experiences?experience=${encodeURIComponent(world.key)}`),
    lastModified: CATALOG_DATES.experiences,
    changeFrequency: 'monthly',
    priority: 0.8,
    images: absoluteImages([getExperienceImage(world.key)]),
  }))

  const serviceRoutes: MetadataRoute.Sitemap = serviceSpotlightCatalog.map(service => ({
    url: absoluteUrl(`/services?service=${encodeURIComponent(service.id)}`),
    lastModified: CATALOG_DATES.services,
    changeFrequency: 'monthly',
    priority: 0.8,
    images: absoluteImages([service.image, service.secondaryImage]),
  }))

  const seasonRoutes: MetadataRoute.Sitemap = seasonQuarters.map(quarter => ({
    url: absoluteUrl(`/seasons?quarter=${encodeURIComponent(quarter.id)}`),
    lastModified: CATALOG_DATES.seasons,
    changeFrequency: 'monthly',
    priority: 0.75,
    images: absoluteImages(getSeasonImages(quarter)),
  }))

  const travelDeskRoutes: MetadataRoute.Sitemap = travelDeskTools.map(tool => ({
    url: absoluteUrl(`/travel-desk?tool=${encodeURIComponent(tool.id)}`),
    lastModified: tool.id === 'visa' ? CATALOG_DATES.visaDesk : CATALOG_DATES.site,
    changeFrequency: tool.id === 'forex' ? 'daily' : 'monthly',
    priority: 0.75,
    images: absoluteImages([tool.image]),
  }))

  const entries = [
    ...coreRoutes,
    ...destinationRoutes,
    ...journeyRoutes,
    ...holidayRoutes,
    ...experienceRoutes,
    ...serviceRoutes,
    ...seasonRoutes,
    ...travelDeskRoutes,
  ]

  const seenUrls = new Set<string>()
  return entries.filter(entry => {
    if (seenUrls.has(entry.url)) return false
    seenUrls.add(entry.url)
    return true
  })
}
