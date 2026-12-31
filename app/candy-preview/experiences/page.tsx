import type { Metadata } from 'next'
import CandyRoom from '../CandyRoom'
import { experienceWorlds as worlds } from '@/lib/candyCatalog'
import ExperienceArcade from './ExperienceArcade'

export const metadata: Metadata = {
  alternates: {canonical:null},
  description: "Discover wildlife, beaches, mountains, culture, adventure and luxury travel experiences.", title: "Travel Experiences & Holiday Ideas", robots: { index: false, follow: false } }

export default async function Experiences({searchParams}:{searchParams:Promise<Record<string,string|string[]|undefined>>}) {
  const params = await searchParams
  return <CandyRoom theme="experiences" label="Experiences">
    <ExperienceArcade key={JSON.stringify([params.mood,params.experience,params.openExperience])} worlds={worlds}/>
  </CandyRoom>
}
