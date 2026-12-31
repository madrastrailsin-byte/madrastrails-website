import type { Metadata } from 'next'
import CandyHolidays from '@/app/candy-preview/holidays/page'
import StructuredData from '@/components/seo/StructuredData'
import { buildWebPageSchema } from '@/app/schema'
import { holidayStyles } from '@/lib/candyCatalog'
import { publicMetadata } from '@/lib/publicMetadata'

const baseTitle = 'Tailor-Made Family, Honeymoon & Luxury Holidays'
const baseDescription =
  'Discover personalised family holidays, couples & honeymoon escapes, group trips, solo journeys and senior-friendly international tours crafted in Chennai by MadrasTrails.'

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
        `${card.copy} Popular ideas: ${card.places}. Customised around your dates with MadrasTrails.`,
        card.photo,
      )
    }
  }
  return publicMetadata('/holidays', baseTitle, baseDescription)
}

export default async function HolidaysPage(props: {
  searchParams: Promise<{ style?: string | string[] }>
}) {
  const { style } = await props.searchParams
  const card = typeof style === 'string' ? holidayStyles.find(item => item.id === style.trim()) : undefined
  const path = card ? `/holidays?style=${encodeURIComponent(card.id)}` : '/holidays'
  return (
    <>
      <StructuredData
        data={buildWebPageSchema({
          path,
          name: card ? `${card.name} — Tailor-Made Holidays | MadrasTrails` : `${baseTitle} | MadrasTrails`,
          description: card ? `${card.copy} Popular ideas: ${card.places}.` : baseDescription,
          type: 'CollectionPage',
          image: card?.photo,
          breadcrumbs: [
            { name: 'Home', path: '/' },
            { name: 'Holidays', path: '/holidays' },
            ...(card ? [{ name: card.name, path }] : []),
          ],
        })}
      />
      <CandyHolidays {...props} />
    </>
  )
}
