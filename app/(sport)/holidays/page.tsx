import type { Metadata } from 'next'
import { holidayStyles } from '@/lib/candyCatalog'
import { publicMetadata } from '@/lib/publicMetadata'
import { metadata as content } from '@/app/candy-preview/holidays/page'

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<{ style?: string | string[] }>
}): Promise<Metadata> {
  const { style } = await searchParams
  if (typeof style === 'string' && style.trim()) {
    const card = holidayStyles.find(item => item.id === style.trim())
    if (card) {
      return publicMetadata(
        `/holidays?style=${encodeURIComponent(card.id)}`,
        `${card.name} — Tailor-Made Holidays`,
        `${card.copy} Popular ideas: ${card.places}.`,
        card.photo,
      )
    }
  }
  return publicMetadata('/holidays', String(content.title), String(content.description))
}

export { default } from '@/app/candy-preview/holidays/page'
