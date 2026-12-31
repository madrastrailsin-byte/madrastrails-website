import { Temporal } from '@js-temporal/polyfill'

export type Airport = {
  code: string
  name: string
  city: string
  country: string
  timezone: string
}

export type FlightJourneyType = 'one-way' | 'round-trip' | 'multi-city'

export type FlightSegment = {
  connectsToPrevious?: boolean
  id: string
  direction: 'onward' | 'return' | 'internal'
  airline: string
  flightNumber: string
  cabin: 'Economy' | 'Premium Economy' | 'Business' | 'First'
  from: Airport | null
  to: Airport | null
  departureDate: string
  departureTime: string
  arrivalDate: string
  arrivalTime: string
  departureTerminal: string
  arrivalTerminal: string
  baggage: string
}

export function flightInstant(
  date: string,
  time: string,
  timezone?: string
): number | null {
  if (!date || !time || !timezone) return null

  try {
    return Temporal.PlainDateTime
      .from(`${date}T${time}`)
      .toZonedDateTime(timezone, {
        disambiguation: 'reject'
      }).epochMilliseconds
  } catch {
    return null
  }
}

export function flightDuration(f: FlightSegment) {
  const start = flightInstant(
    f.departureDate, f.departureTime, f.from?.timezone
  )

  const end = flightInstant(
    f.arrivalDate, f.arrivalTime, f.to?.timezone
  )

  return start === null || end === null || end <= start
    ? null : Math.round((end - start) / 60000)
}

export function layover(a: FlightSegment, b: FlightSegment) {
  if (!b.connectsToPrevious) return null
  if (!a.to || !b.from || a.to.code !== b.from.code) return null

  const start = flightInstant(
    a.arrivalDate, a.arrivalTime, a.to.timezone
  )

  const end = flightInstant(
    b.departureDate, b.departureTime, b.from.timezone
  )

  return start === null || end === null || end < start
    ? null : Math.round((end - start) / 60000)
}

export function durationLabel(minutes: number | null) {
  if (minutes === null) return 'Pending'
  return `${Math.floor(minutes / 60)}h ${minutes % 60}m`
}

export function publicFlights(
  flights: FlightSegment[],
  strict = true
): FlightSegment[] {
  if (!Array.isArray(flights) || flights.length > 100)
    throw new Error('Invalid flight list.')

  return flights.flatMap((f, index) => {
    if (!f.from || !f.to || !f.airline.trim() ||
        !f.flightNumber.trim() || flightDuration(f) === null) {
      if (strict)
        throw new Error(`Complete flight segment ${index + 1} before publishing.`)
      return []
    }

    const airport = (a: Airport): Airport => ({
      code: a.code,
      name: a.name,
      city: a.city,
      country: a.country,
      timezone: a.timezone,
    })

    return [{
      id: f.id,
      connectsToPrevious: f.connectsToPrevious === true,
      direction: f.direction,
      airline: f.airline.trim(),
      flightNumber: f.flightNumber.trim(),
      cabin: f.cabin,
      from: airport(f.from),
      to: airport(f.to),
      departureDate: f.departureDate,
      departureTime: f.departureTime,
      arrivalDate: f.arrivalDate,
      arrivalTime: f.arrivalTime,
      departureTerminal: f.departureTerminal,
      arrivalTerminal: f.arrivalTerminal,
      baggage: f.baggage,
    }]
  })
}
