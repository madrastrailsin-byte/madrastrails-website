import { publicMetadata } from '@/lib/publicMetadata'
import { OUR_STORY_AVAILABLE } from '@/lib/our-story-config'
import type { Metadata } from 'next'
import StoryPresentation from './StoryPresentation'

export const metadata: Metadata = OUR_STORY_AVAILABLE
  ? publicMetadata('/our-story', 'Our Story | MadrasTrails', 'Discover the people behind MadrasTrails.')
  : { title: 'Our Story', robots: { index: false, follow: false } }

export default function OurStory() {
  return <StoryPresentation />
}
