import {
  type FlightSegment,
  flightDuration,
  durationLabel,
  layover
} from '@/lib/team/flightPlanner'
import styles from './itinerary-print.module.css'

function dateLabel(value: string) {
  const date = new Date(`${value}T00:00:00Z`)
  return Number.isNaN(date.getTime()) ? value :
    date.toLocaleDateString('en-IN', {
      day:'numeric', month:'short', year:'numeric',
      timeZone:'UTC'
    })
}

export default function ItineraryFlights({
  flights
}: { flights: FlightSegment[] }) {
  if (!flights.length) return null

  return <section className={styles.section}>
    <div className={styles.sectionTitle}>
      <div>
        <p className={styles.sectionKicker}>YOUR JOURNEY</p>
        <h2 className="font-serif">Flight Itinerary</h2>
      </div>
      <span className={styles.sectionRule}/>
    </div>

    <div className={styles.flightList}>
      {(['onward','internal','return'] as const).flatMap(direction => {
        const segments = flights.filter(f => f.direction === direction)

        return segments.map((f,i) => {
          const connection = i > 0
            ? layover(segments[i-1],f) : null

          return <article key={f.id} className={styles.flightCard}>
            <div className={styles.flightHeading}>
              <span>{direction === 'onward' ? 'ONWARD JOURNEY' :
                direction === 'return' ? 'RETURN JOURNEY' :
                'INTERNAL FLIGHT'}</span>
              <span>Segment {i+1}</span>
            </div>

            {connection !== null && <p className={styles.flightConnection}>
              Connection interval · {durationLabel(connection)}
            </p>}

            <h3>{f.airline} · {f.flightNumber}</h3>

            <div className={styles.flightRoute}>
              <div>
                <strong>{f.from?.code}</strong>
                <p>{f.from?.city || f.from?.name}</p>
                <b>{f.departureTime}</b>
                <small>{dateLabel(f.departureDate)}</small>
                {f.departureTerminal &&
                  <small>Terminal {f.departureTerminal}</small>}
              </div>

              <div className={styles.flightDuration}>
                <small>{durationLabel(flightDuration(f))}</small>
                <span>──────── ✈</span>
                <small>Flight duration</small>
              </div>

              <div>
                <strong>{f.to?.code}</strong>
                <p>{f.to?.city || f.to?.name}</p>
                <b>{f.arrivalTime}</b>
                <small>{dateLabel(f.arrivalDate)}</small>
                {f.arrivalTerminal &&
                  <small>Terminal {f.arrivalTerminal}</small>}
              </div>
            </div>

            <div className={styles.flightMeta}>
              <span>{f.cabin} Class</span>
              {f.baggage && <span>Baggage: {f.baggage}</span>}
            </div>
            <small>All times are local. Proposed schedule subject to confirmation.</small>
          </article>
        })
      })}
    </div>
  </section>
}
