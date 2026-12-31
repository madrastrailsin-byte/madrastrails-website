import type { Metadata } from 'next'
import { experienceWorlds, getExperienceImage } from '@/lib/candyCatalog'
import { publicMetadata } from '@/lib/publicMetadata'
import { metadata as content } from '@/app/candy-preview/experiences/page'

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
  return publicMetadata('/experiences', String(content.title), String(content.description))
}

export { default } from '@/app/candy-preview/experiences/page'
