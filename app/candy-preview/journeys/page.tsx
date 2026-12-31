import type { Metadata } from 'next'
import CandyRoom from '../CandyRoom'
import CandyJourneyClub from './CandyJourneyClub'
import { extraJourneys } from './CandyExtraJourneys'
import CandyStaticDoodles from '../CandyStaticDoodles'
import { publicCatalogue } from './CandyPublicCatalogue'
export const metadata: Metadata = {
  alternates: {canonical:null},
  description: "Discover international holiday ideas, sample itineraries and personalised journeys.", title: "Holiday Packages & Sample Itineraries", robots: { index: false, follow: false } }
const journeys = [
  {
  "photo": "/images/candy-journeys/sri-lanka-commons-final.jpg", code:'LKA', name:'Sri Lanka', line:'ISLAND, UNHURRIED', tone:'lime', days:[['Colombo','Arrival and a relaxed introduction to the city.'],['Sigiriya area','Travel inland; settle into your stay near the cultural sites.'],['Cultural triangle','Explore heritage sites and local landscapes at a comfortable pace.'],['Kandy','Travel to Kandy and explore its lakeside surroundings.'],['Coastal escape','Head towards the coast for downtime.'],['Coast to airport','Allow sufficient transfer time for your departure.']] },
  {
  "photo": "/images/candy-journeys/japan-commons-final.jpg", code:'JPN', name:'Japan', line:'OLD MEETS NEW', tone:'pink', days:[['Tokyo','Arrive and take time to adjust; explore your local neighbourhood.'],['Tokyo','Explore contrasting city districts, gardens and food.'],['Tokyo','Choose a museum, market or relaxed city day.'],['Kyoto','Travel to Kyoto and enjoy a leisurely evening.'],['Kyoto','Explore historic streets, gardens and temples.'],['Kyoto area','Choose nearby cultural sights or a slower local day.'],['Departure','Transfer to the airport with time for check-in.']] },
  {
  "photo": "/images/candy-journeys/united-arab-emirates-commons-final.jpg", code:'ARE', name:'United Arab Emirates', line:'CITY. SAND. SEA.', tone:'sky', days:[['Dubai','Arrive, check in and enjoy a relaxed evening.'],['Dubai','Explore the city, waterfront and historic districts.'],['Dubai area','Choose a desert experience appropriate for your group.'],['Abu Dhabi','Explore architectural and cultural landmarks on a day visit or overnight stay.'],['Departure','Leave time for breakfast and airport transfer.']] },
  {
  "photo": "/images/candy-journeys/switzerland-commons-final.jpg", code:'CHE', name:'Switzerland', line:'TAKE THE SCENIC ROUTE', tone:'mango', days:[['Zurich to Lucerne','Arrive and travel to your base in Lucerne.'],['Lucerne','Explore the lake and old town.'],['Mountain excursion','Choose an accessible mountain outing according to conditions.'],['Interlaken area','Travel to the Bernese Oberland and settle in.'],['Alpine villages','Spend a day exploring villages and scenery, weather permitting.'],['Interlaken area','Keep a flexible day for lakes, walks or a mountain excursion.'],['Departure','Travel to your departure airport with sufficient time.']] },
] as const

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
