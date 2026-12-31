import CandyVisualStandard from '../CandyVisualStandard'
import CandyMassHomeArrow from '../CandyMassHomeArrow'
import CandyEditorialMotion from '../CandyEditorialMotion'
import CandyPlanForm from '../CandyPlanForm'
import CandyRoomCallback from '../CandyRoomCallback'
import s from '../CandyDepartures.module.css'


export const metadata = {
  title: "Plan Your Holiday",
  description: "Tell us your travel preferences and let MadrasTrails help shape your personalised journey.",
  alternates: {canonical:null},
  robots: {index:false,follow:false}
}

export default async function Plan({
  searchParams
}: {
  searchParams: Promise<{
      holiday?: string | string[]
      experience?: string | string[]
      journey?: string | string[]
      destination?: string | string[]
      days?: string | string[]
      journeyName?: string | string[]
      route?: string | string[]
    }>
}) {
  const params = await searchParams
  const {holiday} = params
  const clean=(v:string|string[]|undefined,max:number)=>
    typeof v==='string'?v.trim().slice(0,max):''
  const destination=clean(params.destination,140)
  const requestedDays=Number(clean(params.days,3))
  const days=Number.isInteger(requestedDays)&&requestedDays>=1&&requestedDays<=365
    ?String(requestedDays):''
  const journeyName=clean(params.journeyName,150)
  const journeyCode=clean(params.journey,50)
  const route=clean(params.route,300)
  const experienceOptions:Record<string,{label:string;mood:string}>={
    wild:{label:'Into the Wild',mood:'Adventure'},
    island:{label:'Island Time',mood:'Relaxed'},
    mountain:{label:'Mountain Air',mood:'Adventure'},
    culture:{label:'Culture & Heritage',mood:'Culture & food'},
    food:{label:'Good Taste',mood:'Culture & food'},
    adventure:{label:'Adventure',mood:'Adventure'},
    luxury:{label:'Luxury & Wellness',mood:'Luxury'},
    city:{label:'City Escapes',mood:'Culture & food'}
  }
  const experienceKey=clean(params.experience,30)
  const experience=Object.prototype.hasOwnProperty.call(experienceOptions,experienceKey)
    ?experienceOptions[experienceKey]:undefined
  const journeyNotes=[
    experience&&`Experience preference: ${experience.label}`,
    journeyName&&`Journey preference: ${journeyName}`,
    route&&`Route: ${route}`,
    journeyCode&&`Journey reference: ${journeyCode}`
  ].filter(Boolean).join('\n')
  const holidayStyles: Record<string, string> = {"family": "Family holidays", "couples": "Couples & honeymoons", "friends": "Friends & groups", "bespoke": "Luxury & bespoke", "solo": "Solo escapes", "senior": "Senior-friendly holidays"}
  const initialHolidayStyle =
    typeof holiday === 'string' &&
    Object.prototype.hasOwnProperty.call(holidayStyles, holiday)
      ? holidayStyles[holiday] : ''

  return <main data-candy-standard="true" className={`${s.room} ${s.plan}`} data-candy-editorial><CandyVisualStandard/><CandyEditorialMotion/>
    <CandyMassHomeArrow className={s.returnHome}/>
    <section className={s.planMast}><p>THE MADRASTRAILS TRIP BRIEF</p><h1>YOUR TRIP.<br/><em>YOUR RULES.</em></h1><p>Tell us what you have in mind. We’ll help shape the journey.</p></section>
    <CandyPlanForm
      initialHolidayStyle={initialHolidayStyle}
      initialDestination={destination}
      initialDays={days}
      initialJourneyNotes={journeyNotes}
      initialMood={experience?.mood??''}/>
    <section className={s.planHelp} data-candy-card=""><div><h2>RATHER TALK?</h2><p>Request a callback from our travel team.</p></div><CandyRoomCallback/></section>


    <footer className={s.candyClosing} data-candy-closing="">
        <span>MADE IN MADRAS. MADE FOR THE WORLD.</span>
        <small>© {new Date().getFullYear()} MadrasTrails</small>
    </footer>
</main>
}
