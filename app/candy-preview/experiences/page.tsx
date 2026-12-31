import type { Metadata } from 'next'
import CandyRoom from '../CandyRoom'
import ExperienceArcade from './ExperienceArcade'

export const metadata: Metadata = {
  alternates: {canonical:null},
  description: "Discover wildlife, beaches, mountains, culture, adventure and luxury travel experiences.", title: "Travel Experiences & Holiday Ideas", robots: { index: false, follow: false } }

const worlds = [
  { title:'Wild encounters', line:'INTO THE WILD', icon:'✳', tone:'lime', intro:'Trade the everyday for open landscapes and extraordinary wildlife.', ideas:['Savannah wildlife drives','Guided nature walks where permitted','Birdwatching and conservation experiences'], places:'Kenya · Tanzania · South Africa' },
  { title:'Island time', line:'SLOW IS GOOD', icon:'☀', tone:'pink', intro:'Leave room for quiet mornings, warm water and nowhere else to be.', ideas:['Beach and resort stays','Snorkelling with suitable local operators','Island scenery and coastal food'], places:'Maldives · Indonesia · Mauritius' },
  { title:'Mountain air', line:'HIGH ON LIFE', icon:'△', tone:'sky', intro:'Fresh air, big views and a change of perspective.', ideas:['Scenic rail journeys','Mountain villages and easy walks','Alpine lakes and viewpoints'], places:'Switzerland · New Zealand · Georgia' },
  { title:'Culture & heritage', line:'OLD SOUL. NEW EYES.', icon:'✦', tone:'mango', intro:'Meet the stories behind the streets, temples and monuments.', ideas:['Historic neighbourhood walks','Museums and architectural landmarks','Local traditions and craft encounters'], places:'Japan · Egypt · Italy' },
  { title:'Food & local life', line:'GOOD TASTE', icon:'✺', tone:'orange', intro:'Travel through the flavours, markets and everyday rituals of a place.', ideas:['Market visits','Local food walks','Hands-on cooking experiences'], places:'Thailand · Vietnam · Türkiye' },
  { title:'Adventure', line:'GO A LITTLE WILD', icon:'✷', tone:'aqua', intro:'For those who enjoy a little more movement in their holidays.', ideas:['Guided hikes suited to your ability','Outdoor nature activities','Scenic balloon experiences where available'], places:'New Zealand · Türkiye · Iceland' },
  { title:'Luxury & wellness', line:'THE GOOD LIFE', icon:'✧', tone:'lavender', intro:'Unhurried comfort, thoughtfully chosen stays and time to recharge.', ideas:['Boutique hotels and private transfers','Spa and wellness retreats','Personalised dining and cultural experiences'], places:'Italy · Seychelles · Thailand' },
  { title:'City escapes', line:'CITY. SET. GO.', icon:'✹', tone:'cobalt', intro:'Neighbourhoods, skylines, design, shopping and nights out.', ideas:['City highlights at your own pace','Art, design and shopping districts','Local cafés and evening walks'], places:'Singapore · France · United Arab Emirates' },
] as const

export default async function Experiences({searchParams}:{searchParams:Promise<Record<string,string|string[]|undefined>>}) {
  const params = await searchParams
  return <CandyRoom theme="experiences" label="Experiences">
    <ExperienceArcade key={JSON.stringify([params.mood,params.experience,params.openExperience])} worlds={worlds}/>
  </CandyRoom>
}
