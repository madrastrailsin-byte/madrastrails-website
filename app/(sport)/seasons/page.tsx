import type { Metadata } from 'next'
import CandySeasons from '@/app/candy-preview/seasons/page'
import StructuredData from '@/components/seo/StructuredData'
import { buildWebPageSchema } from '@/app/schema'
import { seasonQuarters } from '@/lib/candyCatalog'
import { publicMetadata } from '@/lib/publicMetadata'

const baseTitle = 'Best Time to Travel: Seasonal Holiday Guide'
const baseDescription =
  'Plan international holidays around your leave calendar. Discover the best destinations for Q1 to Q4 including Thailand, Sri Lanka, Japan, Switzerland, Italy and Kenya.'

function findQuarter(raw?: string | string[]) {
  if (typeof raw !== 'string' || !raw.trim()) return undefined
  const normalized = raw.trim().replace(/^0(?=[1-4]$)/, '')
  return seasonQuarters.find(entry => entry.id === normalized)
}

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<{ quarter?: string | string[] }>
}): Promise<Metadata> {
  const { quarter: raw } = await searchParams
  const season = findQuarter(raw)
  if (season) {
    const places = season.ideas.map(([name]) => name).join(', ')
    return publicMetadata(
      `/seasons?quarter=${encodeURIComponent(season.id)}`,
      `Q${season.id} (${season.months}) Travel Ideas — ${season.name}`,
      `Where to travel in ${season.months}: explore ${places} and seasonal holiday inspiration with MadrasTrails.`,
      `/images/candy/seasons/q${season.id}.webp`,
    )
  }
  return publicMetadata('/seasons', baseTitle, baseDescription)
}

export default async function SeasonsPage(props: {
  searchParams: Promise<{ quarter?: string | string[] }>
}) {
  const { quarter: raw } = await props.searchParams
  const season = findQuarter(raw)
  const path = season ? `/seasons?quarter=${encodeURIComponent(season.id)}` : '/seasons'
  return (
    <>
      <StructuredData
        data={buildWebPageSchema({
          path,
          name: season
            ? `Q${season.id} (${season.months}) Travel Ideas — ${season.name} | MadrasTrails`
            : `${baseTitle} | MadrasTrails`,
          description: baseDescription,
          type: 'CollectionPage',
          image: season ? `/images/candy/seasons/q${season.id}.webp` : undefined,
          breadcrumbs: [
            { name: 'Home', path: '/' },
            { name: 'Seasons', path: '/seasons' },
            ...(season ? [{ name: `Q${season.id} (${season.months})`, path }] : []),
          ],
        })}
      />
      <CandySeasons {...props} />
    </>
  )
}
