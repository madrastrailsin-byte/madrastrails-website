import type { Metadata } from 'next'
import CandyServices from '@/app/candy-preview/services/page'
import StructuredData from '@/components/seo/StructuredData'
import { buildServiceSchema, buildWebPageSchema } from '@/app/schema'
import { serviceAliases, serviceSpotlightCatalog } from '@/lib/candyCatalog'
import { publicMetadata } from '@/lib/publicMetadata'

const baseTitle = 'Flights, Hotels, Visas, Forex & Travel Services'
const baseDescription =
  'End-to-end travel services from MadrasTrails in Chennai: international flights, handpicked stays, custom holidays, visa guidance, travel insurance, forex and cruises.'

function findService(raw?: string | string[]) {
  if (typeof raw !== 'string' || !raw.trim()) return undefined
  const normalized = serviceAliases[raw.trim()] ?? raw.trim()
  return serviceSpotlightCatalog.find(entry => entry.id === normalized)
}

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<{ service?: string | string[] }>
}): Promise<Metadata> {
  const { service: raw } = await searchParams
  const item = findService(raw)
  if (item) {
    return publicMetadata(
      `/services?service=${encodeURIComponent(item.id)}`,
      `${item.name} — Travel Services`,
      item.description,
      item.image,
    )
  }
  return publicMetadata('/services', baseTitle, baseDescription)
}

export default async function ServicesPage(props: {
  searchParams: Promise<{ service?: string | string[] }>
}) {
  const { service: raw } = await props.searchParams
  const item = findService(raw)
  return (
    <>
      <StructuredData
        data={
          item
            ? buildServiceSchema(item)
            : buildWebPageSchema({
                path: '/services',
                name: `${baseTitle} | MadrasTrails`,
                description: baseDescription,
                type: 'CollectionPage',
                breadcrumbs: [
                  { name: 'Home', path: '/' },
                  { name: 'Services', path: '/services' },
                ],
              })
        }
      />
      <CandyServices {...props} />
    </>
  )
}
