import { publicCatalogue } from '@/app/candy-preview/journeys/CandyPublicCatalogue'
import { extraJourneys } from '@/app/candy-preview/journeys/CandyExtraJourneys'
import { services as spotlightServices } from '@/app/candy-preview/services/ServiceSpotlightData'
import { editorialPhotos } from '@/app/candy-preview/CandyEditorialAssets'
import { experiencePhotos } from '@/app/candy-preview/experiences/ExperiencePhotos'

const BLOCKED_ASSET_PREFIXES = [
  '/images/team/',
  '/images/archive/',
  '/images/brand/madrastrails-bank-qr',
  '/images/brand/madrastrails-invoice-logo',
  '/images/madrastrails-itinerary-watermark',
  '/images/itinerary-default-cover',
  '/placeholder',
]

export function isPublicAssetPath(src: string | null | undefined): src is string {
  if (!src || !src.startsWith('/')) return false
  return !BLOCKED_ASSET_PREFIXES.some(prefix => src.startsWith(prefix))
}

export function uniquePublicAssets(paths: ReadonlyArray<string | null | undefined>): string[] {
  const seen = new Set<string>()
  for (const path of paths) {
    if (isPublicAssetPath(path)) seen.add(path)
  }
  return Array.from(seen)
}

// Deterministic repository review dates (never future-dated; avoids dynamic `new Date()` sitemap churn).
export const CATALOG_DATES = {
  site: '2026-12-31',
  destinations: '2026-12-31',
  journeys: '2026-12-31',
  holidays: '2026-12-31',
  experiences: '2026-12-31',
  services: '2026-12-31',
  seasons: '2026-12-31',
  visaDesk: '2026-10-16',
  legal: '2026-12-31',
} as const

export const baseJourneys = [
  {
    photo: '/images/candy-journeys/sri-lanka-commons-final.jpg',
    code: 'LKA',
    name: 'Sri Lanka',
    line: 'ISLAND, UNHURRIED',
    tone: 'lime',
    days: [
      ['Colombo', 'Arrival and a relaxed introduction to the city.'],
      ['Sigiriya area', 'Travel inland; settle into your stay near the cultural sites.'],
      ['Cultural triangle', 'Explore heritage sites and local landscapes at a comfortable pace.'],
      ['Kandy', 'Travel to Kandy and explore its lakeside surroundings.'],
      ['Coastal escape', 'Head towards the coast for downtime.'],
      ['Coast to airport', 'Allow sufficient transfer time for your departure.'],
    ],
  },
  {
    photo: '/images/candy-journeys/japan-commons-final.jpg',
    code: 'JPN',
    name: 'Japan',
    line: 'OLD MEETS NEW',
    tone: 'pink',
    days: [
      ['Tokyo', 'Arrive and take time to adjust; explore your local neighbourhood.'],
      ['Tokyo', 'Explore contrasting city districts, gardens and food.'],
      ['Tokyo', 'Choose a museum, market or relaxed city day.'],
      ['Kyoto', 'Travel to Kyoto and enjoy a leisurely evening.'],
      ['Kyoto', 'Explore historic streets, gardens and temples.'],
      ['Kyoto area', 'Choose nearby cultural sights or a slower local day.'],
      ['Departure', 'Transfer to the airport with time for check-in.'],
    ],
  },
  {
    photo: '/images/candy-journeys/united-arab-emirates-commons-final.jpg',
    code: 'ARE',
    name: 'United Arab Emirates',
    line: 'CITY. SAND. SEA.',
    tone: 'sky',
    days: [
      ['Dubai', 'Arrive, check in and enjoy a relaxed evening.'],
      ['Dubai', 'Explore the city, waterfront and historic districts.'],
      ['Dubai area', 'Choose a desert experience appropriate for your group.'],
      ['Abu Dhabi', 'Explore architectural and cultural landmarks on a day visit or overnight stay.'],
      ['Departure', 'Leave time for breakfast and airport transfer.'],
    ],
  },
  {
    photo: '/images/candy-journeys/switzerland-commons-final.jpg',
    code: 'CHE',
    name: 'Switzerland',
    line: 'TAKE THE SCENIC ROUTE',
    tone: 'mango',
    days: [
      ['Zurich to Lucerne', 'Arrive and travel to your base in Lucerne.'],
      ['Lucerne', 'Explore the lake and old town.'],
      ['Mountain excursion', 'Choose an accessible mountain outing according to conditions.'],
      ['Interlaken area', 'Travel to the Bernese Oberland and settle in.'],
      ['Alpine villages', 'Spend a day exploring villages and scenery, weather permitting.'],
      ['Interlaken area', 'Keep a flexible day for lakes, walks or a mountain excursion.'],
      ['Departure', 'Travel to your departure airport with sufficient time.'],
    ],
  },
] as const

export type PublishedJourney = {
  code: string
  name: string
  line: string
  route?: string
  duration?: number
  days: readonly (readonly [string, string])[]
  photo?: string
  startingPrice?: number
  priceBasis?: string
  sample?: boolean
}

export function getPublishedJourneys(): PublishedJourney[] {
  const seen = new Set<string>()
  const combined: PublishedJourney[] = [...publicCatalogue, ...baseJourneys, ...extraJourneys]
  return combined.filter(journey => {
    if (seen.has(journey.code)) return false
    seen.add(journey.code)
    return true
  })
}

export const holidayStyles = [
  {
    id: 'family',
    name: 'Family holidays',
    headline: 'TOGETHER IS BETTER.',
    copy: 'Kid-friendly experiences, comfortable stays and fun for every generation.',
    places: 'Singapore · Sri Lanka · Switzerland',
    tone: 'sky',
    photo: '/images/destinations/asia/sri-lanka.webp',
  },
  {
    id: 'couples',
    name: 'Couples & honeymoons',
    headline: 'JUST US TWO.',
    copy: 'Romantic escapes, scenic stays and unforgettable moments together.',
    places: 'Maldives · Greece · Mauritius',
    tone: 'pink',
    photo: '/images/destinations/greece/greece-mykonos-hero.webp',
  },
  {
    id: 'friends',
    name: 'Friends & groups',
    headline: 'GOOD COMPANY.',
    copy: 'Shared adventures, lively destinations and experiences made for the gang.',
    places: 'Thailand · Vietnam · UAE',
    tone: 'lime',
    photo: '/images/destinations/asia/thailand.webp',
  },
  {
    id: 'bespoke',
    name: 'Luxury & bespoke',
    headline: 'YOUR TRIP. YOUR RULES.',
    copy: 'Handpicked stays, private experiences and personalised itineraries.',
    places: 'Italy · Japan · Seychelles',
    tone: 'lavender',
    photo: '/images/destinations/italy/italy-amalfi-coast.jpg',
  },
  {
    id: 'solo',
    name: 'Solo escapes',
    headline: 'ME. MYSELF. WORLD.',
    copy: 'Independent exploration, cultural discoveries and flexible itineraries.',
    places: 'Japan · Vietnam · Türkiye',
    tone: 'mango',
    photo: '/images/destinations/japan/atlas-autumn.webp',
  },
  {
    id: 'senior',
    name: 'Senior-friendly holidays',
    headline: 'NO RUSH. JUST JOY.',
    copy: 'Comfortable journeys, relaxed sightseeing and thoughtfully paced itineraries.',
    places: 'New Zealand · Sri Lanka · Singapore',
    tone: 'peach',
    photo: '/images/destinations/new-zealand/rotorua-geothermal-landscape.webp',
  },
] as const

export const experienceKeys = ['wild', 'island', 'mountain', 'culture', 'food', 'adventure', 'luxury', 'city'] as const
export type ExperienceKey = typeof experienceKeys[number]

export const experienceWorlds = [
  { key: 'wild', title: 'Wild encounters', line: 'INTO THE WILD', icon: '✳', tone: 'lime', intro: 'Trade the everyday for open landscapes and extraordinary wildlife.', ideas: ['Savannah wildlife drives', 'Guided nature walks where permitted', 'Birdwatching and conservation experiences'], places: 'Kenya · Tanzania · South Africa' },
  { key: 'island', title: 'Island time', line: 'SLOW IS GOOD', icon: '☀', tone: 'pink', intro: 'Leave room for quiet mornings, warm water and nowhere else to be.', ideas: ['Beach and resort stays', 'Snorkelling with suitable local operators', 'Island scenery and coastal food'], places: 'Maldives · Indonesia · Mauritius' },
  { key: 'mountain', title: 'Mountain air', line: 'HIGH ON LIFE', icon: '△', tone: 'sky', intro: 'Fresh air, big views and a change of perspective.', ideas: ['Scenic rail journeys', 'Mountain villages and easy walks', 'Alpine lakes and viewpoints'], places: 'Switzerland · New Zealand · Georgia' },
  { key: 'culture', title: 'Culture & heritage', line: 'OLD SOUL. NEW EYES.', icon: '✦', tone: 'mango', intro: 'Meet the stories behind the streets, temples and monuments.', ideas: ['Historic neighbourhood walks', 'Museums and architectural landmarks', 'Local traditions and craft encounters'], places: 'Japan · Egypt · Italy' },
  { key: 'food', title: 'Food & local life', line: 'GOOD TASTE', icon: '✺', tone: 'orange', intro: 'Travel through the flavours, markets and everyday rituals of a place.', ideas: ['Market visits', 'Local food walks', 'Hands-on cooking experiences'], places: 'Thailand · Vietnam · Türkiye' },
  { key: 'adventure', title: 'Adventure', line: 'GO A LITTLE WILD', icon: '✷', tone: 'aqua', intro: 'For those who enjoy a little more movement in their holidays.', ideas: ['Guided hikes suited to your ability', 'Outdoor nature activities', 'Scenic balloon experiences where available'], places: 'New Zealand · Türkiye · Iceland' },
  { key: 'luxury', title: 'Luxury & wellness', line: 'THE GOOD LIFE', icon: '✧', tone: 'lavender', intro: 'Unhurried comfort, thoughtfully chosen stays and time to recharge.', ideas: ['Boutique hotels and private transfers', 'Spa and wellness retreats', 'Personalised dining and cultural experiences'], places: 'Italy · Seychelles · Thailand' },
  { key: 'city', title: 'City escapes', line: 'CITY. SET. GO.', icon: '✹', tone: 'cobalt', intro: 'Neighbourhoods, skylines, design, shopping and nights out.', ideas: ['City highlights at your own pace', 'Art, design and shopping districts', 'Local cafés and evening walks'], places: 'Singapore · France · United Arab Emirates' },
] as const

export function getExperienceImage(key: ExperienceKey): string | null {
  return experiencePhotos[key] ?? editorialPhotos[key] ?? null
}

export const seasonQuarters = [
  {
    id: '1',
    months: 'JAN – MAR',
    name: 'Fresh starts',
    line: 'NEW YEAR. NEW VIEWS.',
    tone: 'mango',
    ideas: [
      ['Thailand', 'Explore city streets and choose coastal stays suited to your dates.'],
      ['Sri Lanka', 'Consider cultural sites and a coastal escape; choose the coast for the season.'],
      ['United Arab Emirates', 'Combine city sights and outdoor experiences as conditions allow.'],
    ],
  },
  {
    id: '2',
    months: 'APR – JUN',
    name: 'Sun seekers',
    line: 'LONG DAYS. BIG PLANS.',
    tone: 'cobalt',
    ideas: [
      ['Japan', 'Discover gardens, neighbourhoods and cultural landmarks; weather varies across the country.'],
      ['Switzerland', 'Consider lakes, towns and scenic rail travel; mountain access varies by date.'],
      ['Italy', 'Mix historic cities and coastal scenery, with room for local discoveries.'],
    ],
  },
  {
    id: '3',
    months: 'JUL – SEP',
    name: 'Go a little wild',
    line: 'TAKE THE SCENIC ROUTE.',
    tone: 'lime',
    ideas: [
      ['Kenya', 'Consider wildlife experiences and open landscapes; sightings are never guaranteed.'],
      ['Indonesia', 'Explore cultural landmarks and coastal stays, checking conditions for your island.'],
      ['Tanzania', 'Consider wildlife outings and nature experiences suited to your group.'],
    ],
  },
  {
    id: '4',
    months: 'OCT – DEC',
    name: 'Finish in style',
    line: 'MAKE THE YEAR COUNT.',
    tone: 'pink',
    ideas: [
      ['Vietnam', 'Explore food, cities and landscapes; choose regions around local weather.'],
      ['United Arab Emirates', 'Mix urban attractions, cultural landmarks and outdoor activities.'],
      ['Singapore', 'Enjoy a city break with food, gardens and family-friendly experiences.'],
    ],
  },
] as const

export const seasonExtraPhotos: Record<string, string> = {
  Switzerland: '/images/retro/seasons/switzerland.webp',
  Singapore: '/images/home/hotels/marina-bay-sands.webp',
}

export function getSeasonImages(quarter: typeof seasonQuarters[number]): string[] {
  return uniquePublicAssets([
    `/images/candy/seasons/q${quarter.id}.webp`,
    ...quarter.ideas.map(([name]) => seasonExtraPhotos[name] ?? editorialPhotos[name]),
  ])
}

export const serviceAliases: Record<string, string> = {
  visa: 'visas',
  'visa-assistance': 'visas',
  'travel-insurance': 'insurance',
  'luxury-cruises': 'cruises',
}

const serviceArtById: Record<string, string> = {
  flights: '/images/candy-services-comic-v4/flights-premium.png',
  stays: '/images/candy-services-comic-v4/stays-premium.png',
  'custom-holidays': '/images/candy-services-comic-v4/planning-premium.png',
  visas: '/images/candy-services-comic-v4/visa-premium.png',
  insurance: '/images/candy-services-comic-v4/insurance-premium.png',
  forex: '/images/candy-services-comic-v4/forex-premium.png',
  cruises: '/images/candy-services-comic-v4/cruise-premium.png',
  transfers: '/images/candy-services-comic-v4/transfers-premium.png',
  experiences: '/images/candy-services-comic-v4/sightseeing-premium.png',
  support: '/images/candy-services-comic-v4/support-premium.png',
}

const extraServiceSpotlightItems = [
  {
    id: 'transfers',
    name: 'Airport transfers',
    copy: 'As part of a customised holiday, we help coordinate arrival pickups and onward transport to your accommodation.',
  },
  {
    id: 'experiences',
    name: 'Sightseeing & experiences',
    copy: 'Build the trip around the things you actually want to experience.',
  },
  {
    id: 'support',
    name: 'Customer support',
    copy: 'Need to clarify a travel arrangement or ask for help along the way? Contact our team for assistance.',
  },
] as const

export type ServiceCatalogEntry = {
  id: string
  name: string
  description: string
  image: string
  secondaryImage?: string
}

export const serviceSpotlightCatalog: ServiceCatalogEntry[] = [
  ...spotlightServices.map(item => ({
    id: item.id,
    name: item.name,
    description: item.copy,
    image: serviceArtById[item.id] ?? '/images/candy-services-comic-v4/planning-premium.png',
    secondaryImage: editorialPhotos[item.id],
  })),
  ...extraServiceSpotlightItems.map(item => ({
    id: item.id,
    name: item.name,
    description: item.copy,
    image: serviceArtById[item.id] ?? '/images/candy-services-comic-v4/office-integrated.webp',
  })),
]

export const travelDeskTools = [
  {
    id: 'visa',
    title: 'Visa Guidance & Requirements for Indian Travellers',
    description: 'Explore tourist visa guidance, document preparation notes and official embassy reference links for 66 international destinations.',
    image: '/images/services/passport-stamp-1.webp',
  },
  {
    id: 'forex',
    title: 'Live Currency Converter & Indicative Forex Rates',
    description: 'Check indicative foreign exchange reference rates and plan your international holiday currency before departure.',
    image: '/images/homepage/forex-bg.png',
  },
] as const

export const homeEditorialImages = uniquePublicAssets([
  '/images/madrastrails-og-v4.jpg',
  '/images/candy/hero-camera-plane.webp',
  '/images/destinations/japan/japan-mount-fuji-sunrise.webp',
  '/images/destinations/italy/italy-amalfi-coast-optimized.webp',
  '/images/destinations/africa/egypt.webp',
  '/images/destinations/asia/indonesia.webp',
  '/images/destinations/africa/kenya.webp',
  '/images/destinations/turkiye/turkey.webp',
  '/images/destinations/greece/greece-mykonos-hero.webp',
  '/images/madras-trails-logo-small.webp',
])

export const ourStoryImages = uniquePublicAssets([
  '/images/intro-madras-central.png',
  '/images/our-story/editorial/chennai.webp',
  '/images/our-story/editorial/gideon.webp',
  '/images/our-story/editorial/geetha.webp',
  '/images/our-story/editorial/sree.webp',
  '/images/our-story/editorial/subi.webp',
])

export const homeReelVideos = [
  {
    title: 'MadrasTrails Resort Escape Preview',
    thumbnail: '/images/destinations/italy/italy-amalfi-coast-optimized.webp',
    description: 'Scenic resort escape preview featured on the MadrasTrails homepage travel reel.',
    contentPath: '/videos/hero-resort-av1.mp4',
  },
  {
    title: 'MadrasTrails Signature Holidays Reel',
    thumbnail: '/images/destinations/italy/italy-amalfi-coast-optimized.webp',
    description: 'Curated international resort and holiday inspiration from MadrasTrails in Chennai.',
    contentPath: '/videos/hero-resort-test.mp4',
  },
  {
    title: 'Plan Your Next International Destination',
    thumbnail: '/images/destinations/italy/italy-amalfi-coast-optimized.webp',
    description: 'Destination planning teaser from the MadrasTrails interactive trip brief experience.',
    contentPath: '/videos/plan-journey/optimized/screen-1-destination.mp4',
  },
  {
    title: 'MadrasTrails Contact and Travel Planning Reel',
    thumbnail: '/images/destinations/italy/italy-amalfi-coast-optimized.webp',
    description: 'Speak with our Chennai travel specialists to design a personalised international itinerary.',
    contentPath: '/videos/contact/hero.mp4',
  },
  {
    title: 'MadrasTrails Global Journeys Highlight Reel',
    thumbnail: '/images/destinations/italy/italy-amalfi-coast-optimized.webp',
    description: 'Global destination highlights from MadrasTrails curated holidays.',
    contentPath: '/videos/hero-optimized-720p.mp4',
  },
] as const
