import type { Metadata } from 'next'
import CandyTravelDesk from '@/app/candy-preview/travel-desk/page'
import StructuredData from '@/components/seo/StructuredData'
import { buildWebPageSchema } from '@/app/schema'
import { travelDeskTools } from '@/lib/candyCatalog'
import { publicMetadata } from '@/lib/publicMetadata'

const baseTitle = 'Visa Guidance & Forex Currency Converter'
const baseDescription =
  'Prepare before take-off with tourist visa guidance for 66 international destinations and indicative foreign exchange reference rates from the MadrasTrails Travel Desk.'

function findTool(raw?: string | string[]) {
  if (typeof raw !== 'string' || !raw.trim()) return undefined
  return travelDeskTools.find(entry => entry.id === raw.trim())
}

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<{ tool?: string | string[] }>
}): Promise<Metadata> {
  const { tool: raw } = await searchParams
  const tool = findTool(raw)
  if (tool) {
    return publicMetadata(
      `/travel-desk?tool=${encodeURIComponent(tool.id)}`,
      tool.title,
      tool.description,
      tool.image,
    )
  }
  return publicMetadata('/travel-desk', baseTitle, baseDescription)
}

export default async function TravelDeskPage(props: {
  searchParams: Promise<{ tool?: string | string[] }>
}) {
  const { tool: raw } = await props.searchParams
  const tool = findTool(raw)
  const path = tool ? `/travel-desk?tool=${encodeURIComponent(tool.id)}` : '/travel-desk'
  return (
    <>
      <StructuredData
        data={buildWebPageSchema({
          path,
          name: tool ? `${tool.title} | MadrasTrails` : `${baseTitle} | MadrasTrails`,
          description: tool ? tool.description : baseDescription,
          image: tool?.image,
          breadcrumbs: [
            { name: 'Home', path: '/' },
            { name: 'Travel Desk', path: '/travel-desk' },
            ...(tool ? [{ name: tool.id === 'visa' ? 'Visa Guidance' : 'Forex Converter', path }] : []),
          ],
        })}
      />
      <CandyTravelDesk {...props} />
    </>
  )
}
