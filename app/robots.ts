import type { MetadataRoute } from 'next'
import { siteOrigin } from '@/lib/publicMetadata'

// Private application, preview, API and internal asset paths never belong in search indexes.
const privateDisallows = [
  '/team',
  '/team/',
  '/api/',
  '/itinerary/',
  '/candy-preview',
  '/candy-preview/',
  '/our-story/preview',
  '/plan/atelier',
  '/images/team/',
  '/images/archive/',
  '/images/brand/madrastrails-bank-qr.png',
  '/images/brand/madrastrails-invoice-logo.png',
  '/images/madrastrails-itinerary-watermark.png',
  '/images/itinerary-default-cover.jpg',
  '/placeholder*',
]

// Prevent crawl-budget waste on ad tracking and non-canonical UI filter query permutations
// while keeping canonical `?country=`, `?journey=`, `?style=`, `?experience=`, `?service=`,
// `?quarter=` and `?tool=` pages fully crawlable.
const parameterDisallows = [
  '/*?*utm_',
  '/*?*fbclid=',
  '/*?*gclid=',
  '/*?*msclkid=',
  '/*?*dclid=',
  '/*?*twclid=',
  '/*?*_ga=',
  '/*?*_gl=',
  '/*?*routeFilter=',
  '/*?*seasonTicker=',
  '/*?*openExperience=',
  '/*?*journeyName=',
  '/*?*days=',
]

const publicAllows = [
  '/',
  '/_next/static/',
  '/_next/image/',
]

const standardDisallows = [...privateDisallows, ...parameterDisallows]

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: publicAllows,
        disallow: standardDisallows,
      },
      {
        // Primary search engines: full public rendering access, no artificial crawl throttling.
        userAgent: [
          'Googlebot',
          'Googlebot-Image',
          'Googlebot-Video',
          'Bingbot',
          'Applebot',
          'DuckDuckBot',
          'Slurp',
        ],
        allow: publicAllows,
        disallow: standardDisallows,
      },
      {
        // AI search & live citation crawlers: allow travellers to discover MadrasTrails in answers.
        userAgent: [
          'OAI-SearchBot',
          'ChatGPT-User',
          'Claude-SearchBot',
          'Claude-User',
          'PerplexityBot',
          'Perplexity-User',
        ],
        allow: publicAllows,
        disallow: standardDisallows,
      },
      {
        userAgent: 'SeznamBot',
        allow: publicAllows,
        disallow: standardDisallows,
        other: {
          'Request-Rate': '10/1m',
        },
      },
      {
        userAgent: 'Yandex',
        allow: publicAllows,
        disallow: standardDisallows,
        other: {
          'Clean-param': [
            'utm_source&utm_medium&utm_campaign&utm_term&utm_content&utm_id',
            'fbclid&gclid&msclkid&dclid&twclid&_ga&_gl',
            'from',
          ],
        },
      },
      {
        // Bulk AI model training crawlers: opted out by default; remove an agent here to allow it.
        userAgent: [
          'GPTBot',
          'ClaudeBot',
          'Google-Extended',
          'Applebot-Extended',
          'anthropic-ai',
          'CCBot',
          'meta-externalagent',
          'Amazonbot',
          'Diffbot',
          'Omgilibot',
        ],
        disallow: ['/'],
      },
      {
        // Aggressive commercial scrapers and bots with no organic traveller value.
        userAgent: [
          'Bytespider',
          'MJ12bot',
          'DotBot',
          'BLEXBot',
          'DataForSeoBot',
          'Scrapy',
        ],
        disallow: ['/'],
      },
    ],
    host: siteOrigin,
    sitemap: `${siteOrigin}/sitemap.xml`,
  }
}
