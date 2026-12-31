import type { MetadataRoute } from 'next'
import { candyPaths } from '@/lib/candyRoutes'
import { siteOrigin } from '@/lib/publicMetadata'

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    ...candyPaths, '/privacy-policy', '/terms-and-conditions', '/cancellation-and-refund-policy',
  ].map(path => ({ url: new URL(path, siteOrigin).href }))
}
