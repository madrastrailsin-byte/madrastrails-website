'use client'

import { useState, useSyncExternalStore } from 'react'
import Link from 'next/link'
import ItineraryDocument from '@/app/itinerary/[slug]/ItineraryDocument'
import type { PublicPriceSnapshot } from '@/lib/team/itineraryPricing'
import { pricingReviewQuote } from '../pricing/pricingReviewQuote'

const subscribe = () => () => {}
const readPreview = () => {
  try { return sessionStorage.getItem('crm-pricing-review-itinerary') } catch { return null }
}
const emptyPreview = () => null

export default function PricingReviewItinerary() {
  const [baseOnly, setBaseOnly] = useState(true)
  const saved = useSyncExternalStore(subscribe, readPreview, emptyPreview)
  let prices: (PublicPriceSnapshot & { reviewWarnings?: string[] }) | null = null
  if (saved) {
    try { prices = JSON.parse(saved) } catch { /* Generate the sample again from Pricing. */ }
  }

  return <>
    <div className="flex flex-wrap items-center gap-4 bg-[#eeece5] px-6 py-3 text-sm text-[#153e40] print:hidden">
      <Link className="underline" href={`/team/queries/${pricingReviewQuote.queryId}/quotes/${pricingReviewQuote.id}/pricing`}>Back to Pricing</Link>
      <span>Local itinerary preview · Sample only</span>
      {prices && <label className="flex items-center gap-2">
        <input type="checkbox" checked={baseOnly} onChange={event => setBaseOnly(event.target.checked)} />
        Show base price only
      </label>}
      {prices && <button type="button" className="underline disabled:opacity-60" data-itinerary-print-button>Print / Save PDF</button>}
    </div>
    {!!prices?.reviewWarnings?.length && <p className="bg-[#eeece5] px-6 pb-3 text-sm text-[#153e40] print:hidden">Sample pricing is for review only.</p>}
    {prices ? <ItineraryDocument basePricePreview={baseOnly} p={{
      title: 'Itinerary pricing review', introduction: 'Local sample quotation.',
      heroImageUrl: '', customerName: 'Sample booking', reference: 'Local review',
      destination: 'South Africa', travelDate: '', days: [], inclusions: [], exclusions: [],
      importantNotes: '', changesMade: '', validityDate: '',
      options: prices.options.map((price, index) => ({
        name: `Package Option ${index + 1}`, hotels: [], prices: baseOnly ? {
          ...price, gst: 0, tcs: 0,
          totalWithoutFlights: price.landBeforeTax ?? 0,
          totalWithFlights: (price.landBeforeTax ?? 0) + (price.flightsBeforeTax ?? 0),
        } : price,
      })),
    }} /> : <p className="p-6">Save prices in the local Pricing tab to open the sample itinerary.</p>}
  </>
}
