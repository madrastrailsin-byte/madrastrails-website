import type { Metadata } from 'next'

export const siteOrigin = 'https://www.madrastrails.in'
export const socialImage = {
  url: '/images/madrastrails-og-v4.jpg',
  width: 600,
  height: 315,
  type: 'image/jpeg',
  alt: 'MadrasTrails — Beyond Boundaries. Curated global journeys, crafted personally.',
}

export function truncateDescription(text: string, maxLength = 158): string {
  const clean = text.replace(/\s+/g, ' ').trim()
  if (clean.length <= maxLength) return clean
  const sliced = clean.slice(0, maxLength - 1)
  const lastSpace = sliced.lastIndexOf(' ')
  return `${(lastSpace > 80 ? sliced.slice(0, lastSpace) : sliced).replace(/[,:;.\-\s]+$/, '')}…`
}

export function publicMetadata(
  path: string,
  title: string,
  description: string,
  imagePath?: string | null,
): Metadata {
  const fullTitle = title.includes('MadrasTrails') ? title : `${title} | MadrasTrails`
  const safeDescription = truncateDescription(description, 160)
  const ogImage = imagePath && imagePath.startsWith('/')
    ? { url: imagePath, alt: fullTitle }
    : socialImage
  return {
    title: { absolute: fullTitle },
    description: safeDescription,
    alternates: { canonical: path },
    robots: { index: true, follow: true, googleBot: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1, 'max-video-preview': -1 } },
    openGraph: {
      type: 'website',
      siteName: 'MadrasTrails',
      locale: 'en_IN',
      url: path,
      title: fullTitle,
      description: safeDescription,
      images: [ogImage],
    },
    twitter: {
      card: 'summary_large_image',
      title: fullTitle,
      description: safeDescription,
      images: [ogImage],
    },
  }
}
