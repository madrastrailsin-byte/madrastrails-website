import type { Metadata } from 'next'
import { seasonQuarters } from '@/lib/candyCatalog'
import { publicMetadata } from '@/lib/publicMetadata'
import { metadata as content } from '@/app/candy-preview/seasons/page'

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<{ quarter?: string | string[] }>
}): Promise<Metadata> {
  const { quarter: raw } = await searchParams
  if (typeof raw === 'string' && raw.trim()) {
    const normalized = raw.trim().replace(/^0(?=[1-4]$)/, '')
    const season = seasonQuarters.find(entry => entry.id === normalized)
    if (season) {
      const places = season.ideas.map(([name]) => name).join(', ')
      return publicMetadata(
        `/seasons?quarter=${encodeURIComponent(season.id)}`,
        `Q${season.id} (${season.months}) Travel Ideas — ${season.name}`,
        `Where to travel in ${season.months}: explore ${places} and seasonal holiday inspiration with MadrasTrails.`,
        `/images/candy/seasons/q${season.id}.webp`,
      )
    }
  }
  return publicMetadata('/seasons', String(content.title), String(content.description))
}

export { default } from '@/app/candy-preview/seasons/page'
