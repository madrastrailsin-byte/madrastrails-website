import { MADRAS_TRAILS_EMAIL, MADRAS_TRAILS_PHONE_HREF } from '@/lib/company'
import { serviceSpotlightCatalog, type PublishedJourney } from '@/lib/candyCatalog'
import type { DestinationCatalogEntry } from '@/lib/destinationCatalog'
import { siteOrigin } from '@/lib/publicMetadata'

export const AGENCY_ID = `${siteOrigin}/#agency`
export const WEBSITE_ID = `${siteOrigin}/#website`
export const LOGO_URL = `${siteOrigin}/images/madras-trails-logo-small.webp`

export const VERIFIED_SOCIAL_PROFILES = [
  'https://www.instagram.com/madrastrails/',
  'https://www.facebook.com/MadrasTrails/',
  'https://www.linkedin.com/company/133444316/',
  'https://www.youtube.com/@madrastrails',
] as const

export const organizationSchema = {
  '@type': 'TravelAgency',
  '@id': AGENCY_ID,
  name: 'MadrasTrails',
  legalName: 'Geetha Devsingh, trading as MadrasTrails',
  alternateName: 'MadrasTrails — Beyond Boundaries',
  slogan: 'Travel Like A Local',
  url: siteOrigin,
  logo: {
    '@type': 'ImageObject',
    url: LOGO_URL,
    width: 446,
    height: 88,
  },
  image: `${siteOrigin}/images/madrastrails-og-v4.jpg`,
  description:
    'Chennai-based travel agency designing personalised international holidays, custom itineraries, flights, stays, visa guidance, travel insurance, forex assistance and cruises.',
  foundingDate: '2026',
  telephone: MADRAS_TRAILS_PHONE_HREF,
  email: MADRAS_TRAILS_EMAIL,
  address: {
    '@type': 'PostalAddress',
    streetAddress: '362, Eden Avenue, Mogappair',
    addressLocality: 'Chennai',
    addressRegion: 'Tamil Nadu',
    postalCode: '600037',
    addressCountry: 'IN',
  },
  areaServed: [
    { '@type': 'City', name: 'Chennai' },
    { '@type': 'State', name: 'Tamil Nadu' },
    { '@type': 'Country', name: 'India' },
    { '@type': 'Place', name: 'Worldwide' },
  ],
  sameAs: VERIFIED_SOCIAL_PROFILES,
  contactPoint: {
    '@type': 'ContactPoint',
    contactType: 'customer service',
    telephone: MADRAS_TRAILS_PHONE_HREF,
    email: MADRAS_TRAILS_EMAIL,
    areaServed: 'IN',
    availableLanguage: ['English', 'Tamil'],
  },
  hasOfferCatalog: {
    '@type': 'OfferCatalog',
    name: 'MadrasTrails Travel Services',
    itemListElement: serviceSpotlightCatalog.map(service => ({
      '@type': 'Offer',
      itemOffered: {
        '@type': 'Service',
        name: service.name,
        description: service.description,
        url: `${siteOrigin}/services?service=${encodeURIComponent(service.id)}`,
      },
    })),
  },
}

export function buildAgencyGraph() {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      organizationSchema,
      {
        '@type': 'WebSite',
        '@id': WEBSITE_ID,
        url: siteOrigin,
        name: 'MadrasTrails',
        description:
          'Curated global journeys, crafted personally from Chennai. Explore destination guides, sample itineraries, seasonal travel ideas, visa guidance and forex tools.',
        inLanguage: 'en-IN',
        publisher: { '@id': AGENCY_ID },
      },
    ],
  }
}

export function buildBreadcrumbSchema(items: ReadonlyArray<{ name: string; path: string }>) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: new URL(item.path, siteOrigin).href,
    })),
  }
}

export function buildWebPageSchema({
  path,
  name,
  description,
  type = 'WebPage',
  image,
  breadcrumbs,
}: {
  path: string
  name: string
  description: string
  type?: 'WebPage' | 'CollectionPage' | 'AboutPage' | 'ContactPage'
  image?: string | null
  breadcrumbs?: ReadonlyArray<{ name: string; path: string }>
}) {
  const url = new URL(path, siteOrigin).href
  const graph: Record<string, unknown>[] = [
    {
      '@type': type,
      '@id': `${url}#webpage`,
      url,
      name,
      description,
      inLanguage: 'en-IN',
      isPartOf: { '@id': WEBSITE_ID },
      about: { '@id': AGENCY_ID },
      ...(image && image.startsWith('/') ? { primaryImageOfPage: new URL(image, siteOrigin).href } : {}),
    },
  ]
  if (breadcrumbs && breadcrumbs.length > 0) {
    graph.push({
      '@type': 'BreadcrumbList',
      itemListElement: breadcrumbs.map((item, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: item.name,
        item: new URL(item.path, siteOrigin).href,
      })),
    })
  }
  return { '@context': 'https://schema.org', '@graph': graph }
}

export function buildDestinationSchema(item: DestinationCatalogEntry) {
  const path = `/destinations?country=${encodeURIComponent(item.id)}`
  const url = new URL(path, siteOrigin).href
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'TouristDestination',
        '@id': `${url}#destination`,
        name: item.name,
        description:
          item.intro || `Travel ideas, highlights and planning guidance for ${item.name} from Chennai.`,
        url,
        ...(item.image ? { image: new URL(item.image, siteOrigin).href } : {}),
        touristType: item.vibe,
        containedInPlace: { '@type': 'Place', name: item.region },
        ...(item.highlights.length > 0
          ? {
              includesAttraction: item.highlights.map(name => ({
                '@type': 'TouristAttraction',
                name,
              })),
            }
          : {}),
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: siteOrigin },
          { '@type': 'ListItem', position: 2, name: 'Destinations', item: `${siteOrigin}/destinations` },
          { '@type': 'ListItem', position: 3, name: item.name, item: url },
        ],
      },
    ],
  }
}

export function buildJourneySchema(journey: PublishedJourney) {
  const path = `/journeys?journey=${encodeURIComponent(journey.code)}`
  const url = new URL(path, siteOrigin).href
  const days = journey.duration ?? journey.days.length
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'TouristTrip',
        '@id': `${url}#trip`,
        name: `${journey.name} — ${journey.line}`,
        description: `${days}-day ${journey.sample ? 'sample ' : ''}itinerary${journey.route ? ` covering ${journey.route}` : ''}, customisable around your dates, hotels and pace with MadrasTrails.`,
        url,
        ...(journey.photo ? { image: new URL(journey.photo, siteOrigin).href } : {}),
        provider: { '@id': AGENCY_ID },
        itinerary: {
          '@type': 'ItemList',
          numberOfItems: journey.days.length,
          itemListElement: journey.days.map(([dayTitle, dayDesc], index) => ({
            '@type': 'ListItem',
            position: index + 1,
            name: `Day ${index + 1}: ${dayTitle}`,
            description: dayDesc,
          })),
        },
        ...(typeof journey.startingPrice === 'number' && journey.startingPrice > 0
          ? {
              offers: {
                '@type': 'Offer',
                price: journey.startingPrice,
                priceCurrency: 'INR',
                url,
                description: journey.priceBasis ?? 'Indicative starting price per person, twin sharing',
                seller: { '@id': AGENCY_ID },
              },
            }
          : {}),
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: siteOrigin },
          { '@type': 'ListItem', position: 2, name: 'Journeys', item: `${siteOrigin}/journeys` },
          { '@type': 'ListItem', position: 3, name: journey.name, item: url },
        ],
      },
    ],
  }
}

export function buildServiceSchema(service: {
  id: string
  name: string
  description: string
  image: string
}) {
  const path = `/services?service=${encodeURIComponent(service.id)}`
  const url = new URL(path, siteOrigin).href
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Service',
        '@id': `${url}#service`,
        name: service.name,
        description: service.description,
        url,
        image: new URL(service.image, siteOrigin).href,
        serviceType: service.name,
        provider: { '@id': AGENCY_ID },
        areaServed: [
          { '@type': 'City', name: 'Chennai' },
          { '@type': 'State', name: 'Tamil Nadu' },
          { '@type': 'Country', name: 'India' },
        ],
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: siteOrigin },
          { '@type': 'ListItem', position: 2, name: 'Services', item: `${siteOrigin}/services` },
          { '@type': 'ListItem', position: 3, name: service.name, item: url },
        ],
      },
    ],
  }
}
