import type { Metadata } from 'next'
import { destinationKey, getPublishedDestinations } from '@/lib/destinationCatalog'
import DestinationStudio from './DestinationStudio'

export const metadata: Metadata = {
  title: 'Destinations | MadrasTrails Candy Sport',
  robots: { index: false, follow: false },
}

export default async function Destinations({
  searchParams,
}: {
  searchParams: Promise<{ country?: string | string[]; from?: string | string[] }>
}) {
  const { country, from } = await searchParams
  const requested = typeof country === 'string' ? destinationKey(country) : ''
  const destinations = getPublishedDestinations()
  const selected = destinations.find(item => item.id === requested)
  return (
    <DestinationStudio
      key={selected?.id ?? ''}
      returnToDiscover={from === 'discover'}
      destinations={destinations}
      initial={selected?.id ?? ''}
    />
  )
}
