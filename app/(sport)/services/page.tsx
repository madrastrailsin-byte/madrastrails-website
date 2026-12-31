import type { Metadata } from 'next'
import { serviceAliases, serviceSpotlightCatalog } from '@/lib/candyCatalog'
import { publicMetadata } from '@/lib/publicMetadata'
import { metadata as content } from '@/app/candy-preview/services/page'

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<{ service?: string | string[] }>
}): Promise<Metadata> {
  const { service: raw } = await searchParams
  if (typeof raw === 'string' && raw.trim()) {
    const normalized = serviceAliases[raw.trim()] ?? raw.trim()
    const item = serviceSpotlightCatalog.find(entry => entry.id === normalized)
    if (item) {
      return publicMetadata(
        `/services?service=${encodeURIComponent(item.id)}`,
        `${item.name} — Travel Services`,
        item.description,
        item.image,
      )
    }
  }
  return publicMetadata('/services', String(content.title), String(content.description))
}

export { default } from '@/app/candy-preview/services/page'
