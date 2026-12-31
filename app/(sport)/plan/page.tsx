import CandyPlan from '@/app/candy-preview/plan/page'
import StructuredData from '@/components/seo/StructuredData'
import { buildWebPageSchema } from '@/app/schema'
import { publicMetadata } from '@/lib/publicMetadata'

const pageTitle = 'Plan a Customized Holiday from Chennai'
const pageDescription =
  'Share your destination, dates, group size and travel style to receive a personalised holiday brief from MadrasTrails. Fast, human-led itinerary planning via WhatsApp.'

export const metadata = publicMetadata('/plan', pageTitle, pageDescription)

export default function PlanPage(props: {
  searchParams: Promise<{
    holiday?: string | string[]
    experience?: string | string[]
    journey?: string | string[]
    destination?: string | string[]
    days?: string | string[]
    journeyName?: string | string[]
    route?: string | string[]
  }>
}) {
  return (
    <>
      <StructuredData
        data={buildWebPageSchema({
          path: '/plan',
          name: `${pageTitle} | MadrasTrails`,
          description: pageDescription,
          breadcrumbs: [
            { name: 'Home', path: '/' },
            { name: 'Plan Your Trip', path: '/plan' },
          ],
        })}
      />
      <CandyPlan {...props} />
    </>
  )
}
