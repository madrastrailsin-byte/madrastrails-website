import CandyVisualStandard from '../CandyVisualStandard'
import CandyMassHomeArrow from '../CandyMassHomeArrow'
import CandyEditorialMotion from '../CandyEditorialMotion'
import Link from 'next/link'
import { Suspense } from 'react'
import { forexCurrencies, getForexRates } from '@/lib/forex'
import { CandyVisa, CandyForex } from '../CandyTravelToolsClient'
import toolStyles from '../CandyTravelTools.module.css'
import CandyRoomCallback from '../CandyRoomCallback'
import s from '../CandyDepartures.module.css'

const emptyRates = () => forexCurrencies.map(currency => ({...currency, rate: null, date: null, previousRate: null, previousDate: null}))
async function Rates() {
  const rates = await getForexRates().catch(emptyRates)
  return <CandyForex rates={rates} showEnquiry />
}

export const metadata = {
  title: "Visa Guidance & Currency Converter",
  description: "Explore visa guidance and indicative currency conversion tools before your next international trip.",
  alternates: {canonical:null},
  robots: {index:false,follow:false}
}

export default async function TravelDesk({searchParams}: {searchParams: Promise<{tool?: string | string[]}>}) {
  const {tool}=await searchParams
  const visa = tool !== 'forex', forex = tool === 'forex'
  return <main data-candy-standard="true" className={`${s.room} ${s.desk}`} data-candy-editorial><CandyVisualStandard/><CandyEditorialMotion/>
    <CandyMassHomeArrow className={s.returnHome}/>
    <section className={s.deskMast}><div className={s.boardCode}>MAA / TRAVEL DESK</div><h1>THE TRAVEL <em>CONTROL ROOM.</em></h1><p>Documents and currency, sorted in one place.</p><nav className={s.boardStrip} aria-label="Travel desk navigation">
  <Link href="/travel-desk?tool=visa"
    aria-current={visa ? 'page' : undefined}>
    DOCUMENTS
  </Link>
  <Link href="/travel-desk?tool=forex"
    aria-current={forex ? 'page' : undefined}>
    MONEY
  </Link>

</nav></section>
    <section className={`${s.tools} ${toolStyles.workspace}`} aria-label="Travel essentials" data-desk-compact="true">
      {visa && <CandyVisa showEnquiry={true}/>}
      {forex && <Suspense fallback={<CandyForex rates={emptyRates()} loading showEnquiry={true}/>}><Rates/></Suspense>}
    </section>
    <section id="candy-desk-help" className={s.help} data-candy-card=""><div><h2>NEED A HAND?</h2><p>Our travel team can help with visa and foreign exchange enquiries.</p></div><CandyRoomCallback/></section>


    <footer className={s.candyClosing} data-candy-closing="">
        <span>MADE IN MADRAS. MADE FOR THE WORLD.</span>
        <small>© {new Date().getFullYear()} MadrasTrails</small>
    </footer>
</main>
}
