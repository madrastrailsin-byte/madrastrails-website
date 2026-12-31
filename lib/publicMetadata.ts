import type { Metadata } from 'next'

export const siteOrigin = 'https://www.madrastrails.in'
export const socialImage = {
  url: '/images/madrastrails-og-v4.jpg',
  width: 600,
  height: 315,
  type: 'image/jpeg',
  alt: 'MadrasTrails — Curated journeys for travellers who seek stories, not itineraries.',
}

export function publicMetadata(path: string, title: string, description: string): Metadata {
  const fullTitle = title.includes('MadrasTrails') ? title : `${title} | MadrasTrails`
  return {
    title: { absolute: fullTitle },
    description,
    alternates: { canonical: path },
    openGraph: {
      type: 'website', siteName: 'MadrasTrails', locale: 'en_US',
      url: path, title: fullTitle, description, images: [socialImage],
    },
    twitter: { card: 'summary_large_image', title: fullTitle, description, images: [socialImage] },
  }
}
