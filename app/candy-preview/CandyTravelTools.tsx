import { Suspense } from 'react'
import { forexCurrencies, getForexRates } from '@/lib/forex'
import { CandyVisa, CandyForex } from './CandyTravelToolsClient'
import s from './CandyTravelTools.module.css'

const emptyRates = () => forexCurrencies.map(currency => ({
  ...currency, rate: null, date: null, previousRate: null, previousDate: null,
}))

async function Rates() {
  const rates = await getForexRates().catch(emptyRates)
  return <CandyForex rates={rates} />
}

export default function CandyTravelTools() {
  return (
    <div className={s.workspace}>
      <CandyVisa />
      <Suspense fallback={<CandyForex rates={emptyRates()} loading />}>
        <Rates />
      </Suspense>
    </div>
  )
}
