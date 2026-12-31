import type { Metadata } from 'next'
import CandyRoom from '../CandyRoom'
import CandyJourneyClub from './CandyJourneyClub'
import { extraJourneys } from './CandyExtraJourneys'
import CandyStaticDoodles from '../CandyStaticDoodles'
import { baseJourneys } from '@/lib/candyCatalog'
import { publicCatalogue } from './CandyPublicCatalogue'
export const metadata: Metadata = {
  alternates: {canonical:null},
  description: "Discover international holiday ideas, sample itineraries and personalised journeys.", title: "Holiday Packages & Sample Itineraries", robots: { index: false, follow: false } }
const journeys = baseJourneys

type Search = Record<string, string | string[] | undefined>
export default async function Journeys({searchParams}:{searchParams:Promise<Search>}){
 const params = await searchParams
 const quarter = Number(params.quarter || params.seasonTicker)
 const valid = Number.isInteger(quarter) && quarter >= 1 && quarter <= 4
 const month = Number(new Intl.DateTimeFormat('en-US',{month:'numeric',timeZone:'Asia/Kolkata'}).format(new Date()))
 const initial = {
   quarter: valid ? quarter - 1 : Math.floor((month - 1) / 3),
   seasonOnly: valid && params.quarter !== undefined,
   code: typeof params.journey === 'string' ? params.journey : '',
   filter: typeof params.routeFilter === 'string' ? params.routeFilter : '',
 }
 return <CandyRoom theme="journeys" label="Journeys"><div data-candy-preview data-candy-editorial><CandyStaticDoodles/><CandyJourneyClub key={JSON.stringify(initial)} initial={initial} journeys={[...publicCatalogue,...journeys,...extraJourneys]}/></div></CandyRoom>
}
