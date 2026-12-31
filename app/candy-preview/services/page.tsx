import {services} from './ServiceSpotlightData'
import type { Metadata } from 'next'
import CandyRoom from '../CandyRoom'
export const metadata: Metadata = {
  alternates: {canonical:null},
  description: "Personalised travel services for your next holiday, from flights and accommodation to travel essentials.", title: "Flights, Hotels, Visas & Travel Services", robots: { index: false, follow: false } }


import ServicesComic from './ServicesComic'

export default async function Services({ searchParams }: { searchParams: Promise<{ service?: string | string[] }> }) {
  const requested = (await searchParams).service
  return <CandyRoom theme="services" label="Travel services">
    <ServicesComic services={services} requested={Array.isArray(requested) ? requested[0] : requested}/>
  </CandyRoom>
}
