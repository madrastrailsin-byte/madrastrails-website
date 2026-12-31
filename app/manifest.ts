import type { MetadataRoute } from 'next'

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'MadrasTrails — Beyond Boundaries',
    short_name: 'MadrasTrails',
    description:
      'Personalised international holidays, curated itineraries, visa guidance and travel services from Chennai.',
    start_url: '/',
    display: 'standalone',
    background_color: '#071B24',
    theme_color: '#0D4C5C',
    icons: [
      {
        src: '/icon.png',
        sizes: '512x512',
        type: 'image/png',
      },
      {
        src: '/apple-icon.png',
        sizes: '180x180',
        type: 'image/png',
      },
    ],
  }
}
