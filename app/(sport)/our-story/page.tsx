import CandyOurStory from '@/app/candy-preview/our-story/page'
import StructuredData from '@/components/seo/StructuredData'
import { buildWebPageSchema } from '@/app/schema'
import { publicMetadata } from '@/lib/publicMetadata'

const pageTitle = 'Our Story: Chennai Travel Designers'
const pageDescription =
  'Meet the MadrasTrails team in Mogappair, Chennai. Discover how we craft personalised international holidays with transparent planning, local insight and dedicated support.'

export const metadata = publicMetadata('/our-story', pageTitle, pageDescription)

export default function OurStoryPage() {
  return (
    <>
      <StructuredData
        data={buildWebPageSchema({
          path: '/our-story',
          name: `${pageTitle} | MadrasTrails`,
          description: pageDescription,
          type: 'AboutPage',
          image: '/images/intro-madras-central.png',
          breadcrumbs: [
            { name: 'Home', path: '/' },
            { name: 'Our Story', path: '/our-story' },
          ],
        })}
      />
      <CandyOurStory />
    </>
  )
}
