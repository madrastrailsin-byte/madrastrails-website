import type { Metadata } from 'next'
import CandyExperiences from '@/app/candy-preview/experiences/page'
import StructuredData from '@/components/seo/StructuredData'
import { buildWebPageSchema } from '@/app/schema'
import { experienceWorlds, getExperienceImage } from '@/lib/candyCatalog'
import { publicMetadata } from '@/lib/publicMetadata'

const baseTitle = 'Curated Travel Experiences & Holiday Themes'
const baseDescription =
  'Explore safari wildlife drives, island escapes, alpine rail trips, cultural heritage, local food trails, adventure, wellness and city breaks curated by MadrasTrails.'

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<{ experience?: string | string[] }>
}): Promise<Metadata> {
  const { experience } = await searchParams
  if (typeof experience === 'string' && experience.trim()) {
    const world = experienceWorlds.find(item => item.key === experience.trim())
    if (world) {
      return publicMetadata(
        `/experiences?experience=${encodeURIComponent(world.key)}`,
        `${world.title} — Travel Experiences`,
        `${world.intro} Explore ideas in ${world.places} with MadrasTrails.`,
        getExperienceImage(world.key),
      )
    }
  }
  return publicMetadata('/experiences', baseTitle, baseDescription)
}

export default async function ExperiencesPage(props: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const params = await props.searchParams
  const world =
    typeof params.experience === 'string'
      ? experienceWorlds.find(item => item.key === params.experience)
      : undefined
  const path = world ? `/experiences?experience=${encodeURIComponent(world.key)}` : '/experiences'
  return (
    <>
      <StructuredData
        data={buildWebPageSchema({
          path,
          name: world ? `${world.title} — Travel Experiences | MadrasTrails` : `${baseTitle} | MadrasTrails`,
          description: world ? `${world.intro} Explore ideas in ${world.places}.` : baseDescription,
          type: 'CollectionPage',
          image: world ? getExperienceImage(world.key) : undefined,
          breadcrumbs: [
            { name: 'Home', path: '/' },
            { name: 'Experiences', path: '/experiences' },
            ...(world ? [{ name: world.title, path }] : []),
          ],
        })}
      />
      <CandyExperiences {...props} />
    </>
  )
}
