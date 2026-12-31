import CandyContact from '@/app/candy-preview/contact/page'
import StructuredData from '@/components/seo/StructuredData'
import { buildWebPageSchema } from '@/app/schema'
import { publicMetadata } from '@/lib/publicMetadata'

const pageTitle = 'Contact MadrasTrails | Chennai Travel Agency'
const pageDescription =
  'Speak with MadrasTrails in Mogappair, Chennai for customised international holidays, flights, stays, visa assistance or callback requests via phone, email or WhatsApp.'

export const metadata = publicMetadata('/contact', pageTitle, pageDescription)

export default function ContactPage(props: {
  searchParams: Promise<{ service?: string | string[] }>
}) {
  return (
    <>
      <StructuredData
        data={buildWebPageSchema({
          path: '/contact',
          name: pageTitle,
          description: pageDescription,
          type: 'ContactPage',
          breadcrumbs: [
            { name: 'Home', path: '/' },
            { name: 'Contact', path: '/contact' },
          ],
        })}
      />
      <CandyContact {...props} />
    </>
  )
}
