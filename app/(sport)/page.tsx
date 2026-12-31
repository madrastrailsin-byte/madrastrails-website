import CandyHome from '@/app/candy-preview/page'
import StructuredData from '@/components/seo/StructuredData'
import { buildWebPageSchema } from '@/app/schema'
import { publicMetadata } from '@/lib/publicMetadata'

const pageTitle = 'MadrasTrails | Custom International Holidays from Chennai'
const pageDescription =
  'Plan personalised international holidays from Chennai with MadrasTrails. Explore 100+ destination guides, custom itineraries, flights, stays, visa guidance and forex.'

export const metadata = publicMetadata('/', pageTitle, pageDescription)

export default function HomePage() {
  return (
    <>
      <StructuredData
        data={buildWebPageSchema({
          path: '/',
          name: pageTitle,
          description: pageDescription,
          image: '/images/candy/hero-camera-plane.webp',
        })}
      />
      <CandyHome />
    </>
  )
}
