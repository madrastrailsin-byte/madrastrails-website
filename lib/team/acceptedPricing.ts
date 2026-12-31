import type { SupabaseClient } from '@supabase/supabase-js'
import type { PublicOptionPrice, PublicPriceSnapshot } from './itineraryPricing'
import type { PublicHotel, PublicItineraryPayload } from './publicItinerary'
import type { TripType } from './tripType'

export type AcceptedPrice = {
  id: string
  quote_id: string
  revision: number
  trip_type: TripType
  accepted_at: string
  option: { id: string; name: string; hotels: Array<PublicHotel & { id: string }> }
  price: PublicOptionPrice
  financial: NonNullable<PublicPriceSnapshot['bookingFinancials']>[string] | null
}

export async function readAcceptedPrice(db: SupabaseClient, queryId: string) {
  const result = await db.rpc('team_customer_price_history', { p_query_id: queryId }).order('revision', { ascending: false }).limit(1).maybeSingle<AcceptedPrice>()
  if (result.error?.code === 'PGRST205' || result.error?.code === '42P01') return null
  if (result.error) throw new Error('Unable to load the accepted booking price.')
  return result.data
}

export function acceptedPriceSnapshot(accepted: AcceptedPrice): PublicPriceSnapshot {
  return { options: [accepted.price], savedAt: accepted.accepted_at, tripType: accepted.trip_type, fingerprint: '' }
}

export function priceSummary(price: PublicOptionPrice) {
  const cents = (amount: number) => Math.round(amount * 100)
  const values = [price.landBeforeTax, price.flightsBeforeTax, price.gst, price.tcs, price.totalWithFlights,
    price.totalWithoutFlights]
  if (values.some(amount => typeof amount !== 'number' || !Number.isSafeInteger(cents(amount)) || amount < 0)) {
    return null
  }
  const beforeTax = cents(price.landBeforeTax!) + cents(price.flightsBeforeTax!)
  const gst = cents(price.gst!)
  const tcs = cents(price.tcs!)
  const payable = cents(price.totalWithFlights)
  return beforeTax + gst + tcs === payable && cents(price.totalWithoutFlights) <= payable
    ? { beforeTax, gst, tcs, payable } : null
}

export function historicalPublishedPrice(published: PublicItineraryPayload | null | undefined) {
  if (!published) throw new Error('No published price snapshot is available for this historical booking.')
  return published
}
