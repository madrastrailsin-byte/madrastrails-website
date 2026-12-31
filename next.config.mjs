import path from 'node:path'
import { browserPolicy } from './lib/team/csp.mjs'
import { fileURLToPath } from 'node:url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const itineraryCoverPattern = supabaseUrl?.startsWith('https://')
  ? new URL('/storage/v1/object/public/itinerary-covers/**', supabaseUrl)
  : null

/** @type {import('next').NextConfig} */
const nextConfig = {
  poweredByHeader: false,
  allowedDevOrigins: ['192.168.1.4'],
  turbopack: {
    root: __dirname,
  },
  outputFileTracingRoot: __dirname,
  async redirects() {
    // Only the previously published destination slugs are redirected. Unknown paths stay 404.
    const countries = [
      'japan', 'switzerland', 'france', 'italy', 'germany',
      'united-arab-emirates', 'maldives', 'singapore', 'greece', 'australia',
      'new-zealand', 'norway', 'iceland', 'canada', 'united-kingdom',
      'spain', 'turkiye', 'austria', 'portugal', 'netherlands',
      'ireland', 'belgium', 'denmark', 'sweden', 'czech-republic',
      'hungary', 'china', 'thailand', 'malaysia', 'south-korea',
      'vietnam', 'indonesia', 'philippines', 'hong-kong', 'united-states',
      'mexico', 'egypt', 'south-africa', 'brazil', 'argentina',
      'sri-lanka', 'nepal', 'bhutan', 'cambodia', 'taiwan',
      'uzbekistan', 'georgia', 'finland', 'croatia', 'poland',
      'morocco', 'kenya', 'tanzania', 'namibia', 'seychelles',
      'mauritius', 'oman', 'qatar', 'peru', 'chile',
      'ecuador', 'costa-rica', 'fiji', 'french-polynesia', 'saudi-arabia',
    ]
    const holidays = {
      'passport-and-go': '/holidays',
      'beyond-the-ordinary': '/experiences',
      'festive-edit': '/seasons',
      'once-in-a-lifetime': '/holidays?style=bespoke',
      'chasing-seasons': '/seasons',
      'family-adventures': '/holidays?style=family',
    }
    return [
      ...countries.map(slug => ({
        source: `/destinations/${slug}`, destination: `/destinations?country=${slug}`, permanent: true,
      })),
      ...Object.entries(holidays).map(([slug, destination]) => ({
        source: `/holidays/${slug}`, destination, permanent: true,
      })),
      { source: '/journeys/sri-lanka', destination: '/journeys?journey=CAT-0', permanent: true },
    ]
  },
  async headers() {
    const routeSecurityHeaders = [
      { key: 'Content-Security-Policy', value: browserPolicy('', { allowAnalytics: false }) },
      { key: 'X-Frame-Options', value: 'DENY' },
      { key: 'X-Content-Type-Options', value: 'nosniff' },
      { key: 'Referrer-Policy', value: 'no-referrer' },
    ]
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'Content-Security-Policy', value: browserPolicy() },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
        ],
      },
      ...['/team/:path*', '/itinerary/:path*', '/api/:path*'].map(source => ({
        source, headers: [...routeSecurityHeaders,
          { key: 'X-Robots-Tag', value: 'noindex, nofollow, noarchive' },
          { key: 'Cache-Control', value: 'private, no-store, max-age=0' },
        ],
      })),
      {
        source: '/videos/services/hero.058e56fde19b.mp4',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable',
          },
        ],
      },
      {
        source: '/videos/services/hero-cta.5c822b2d6e09.mp4',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable',
          },
        ],
      },
      {
        source: '/hdri/sunrise-clouds-01.12160ae49759.exr',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable',
          },
        ],
      },
      {
        source: '/textures/earth_normal_8k.40053a14fef6.png',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable',
          },
        ],
      },
      {
        source: '/textures/earth_specular_8k.733e74bbe1ff.png',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable',
          },
        ],
      },
      {
        source: '/textures/earth_clouds_8k.b6a30378ffda.jpg',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable',
          },
        ],
      },
      {
        source: '/textures/earth-clouds-4k.c2fe168bcb69.webp',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable',
          },
        ],
      },
      {
        source: '/backgrounds/stars.1fd005ddd6d5.jpg',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable',
          },
        ],
      },
    ]
  },
  images: {
    qualities: [70, 75, 78, 82],
    remotePatterns: [
      ...(itineraryCoverPattern ? [itineraryCoverPattern] : []),
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
        port: '',
        pathname: '/photo-*',
        search: '?q=85&w=1400&auto=format&fit=crop',
      },
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
        port: '',
        pathname: '/photo-*',
        search: '?q=85&w=1600&auto=format&fit=crop',
      },
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
        port: '',
        pathname: '/photo-*',
        search: '?q=85&w=1800&auto=format&fit=crop',
      },
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
        port: '',
        pathname: '/photo-*',
        search: '?q=85&w=2000&auto=format&fit=crop',
      },
    ],
  },
}

export default nextConfig
