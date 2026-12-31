import type { Metadata } from 'next'
import { travelDeskTools } from '@/lib/candyCatalog'
import { publicMetadata } from '@/lib/publicMetadata'
import { metadata as content } from '@/app/candy-preview/travel-desk/page'

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<{ tool?: string | string[] }>
}): Promise<Metadata> {
  const { tool: raw } = await searchParams
  if (typeof raw === 'string' && raw.trim()) {
    const tool = travelDeskTools.find(entry => entry.id === raw.trim())
    if (tool) {
      return publicMetadata(
        `/travel-desk?tool=${encodeURIComponent(tool.id)}`,
        tool.title,
        tool.description,
        tool.image,
      )
    }
  }
  return publicMetadata('/travel-desk', String(content.title), String(content.description))
}

export { default } from '@/app/candy-preview/travel-desk/page'
