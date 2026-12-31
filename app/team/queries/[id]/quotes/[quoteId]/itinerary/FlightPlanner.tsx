'use client'

import { useEffect, useState, useId } from 'react'
import {
  type Airport, type FlightSegment, type FlightJourneyType,
  flightDuration, layover, durationLabel
} from '@/lib/team/flightPlanner'
import styles from './FlightPlanner.module.css'

function AirportSearch({ label, value, onChange }: {
  label: string
  value: Airport | null
  onChange: (airport: Airport | null) => void
}) {
  const [term, setTerm] = useState('')
  const [results, setResults] = useState<Airport[]>([])
  const [open, setOpen] = useState(false)
  const [status, setStatus] = useState('')
  const id = useId()

  useEffect(() => {
    if (!open || term.trim().length < 2) return

    const controller = new AbortController()
    const timer = setTimeout(async () => {
      try {
        setStatus('Searching…')
        const response = await fetch(
          `/api/team/airports?q=${encodeURIComponent(term)}`,
          { signal: controller.signal }
        )
        if (!response.ok) throw new Error()
        const data = await response.json()
        if (!controller.signal.aborted) {
          setResults(data)
          setStatus(data.length ? '' : 'No matching airports')
        }
      } catch {
        if (!controller.signal.aborted)
          setStatus('Airport lookup unavailable')
      }
    }, 250)

    return () => {
      clearTimeout(timer)
      controller.abort()
    }
  }, [term, open])

  return <div className={styles.airport}>
    <label htmlFor={id}>{label}</label>
    <input id={id}
      autoComplete="off"
      placeholder="City, airport or IATA code"
      value={open ? term : value ? `${value.code} · ${value.city || value.name}` : ''}
      onFocus={() => {
        setStatus('')
        setResults([])
        setTerm(value?.code ?? '')
        setOpen(true)
      }}
      onChange={e => {
        setTerm(e.target.value)
        setResults([])
        setStatus('')
        onChange(null)
      }}
      onBlur={() => setOpen(false)}
      onKeyDown={e => {
        if (e.key === 'Escape') setOpen(false)
        if (open && e.key === 'Enter' && results.length === 1) {
          e.preventDefault()
          onChange(results[0])
          setOpen(false)
        }
      }}
    />
    {open && <div className={styles.suggestions}>
      {status && <small>{status}</small>}
      {results.map(a => <button
        type="button"
        key={a.code}
        onPointerDown={e => e.preventDefault()}
        onClick={() => {
          onChange(a)
          setOpen(false)
        }}>
        <strong>{a.code} · {a.city}</strong>
        <small>{a.name} · {a.country}</small>
      </button>)}
    </div>}
  </div>
}

export default function FlightPlanner({ flights, startDate, onChange, journeyType, onJourneyTypeChange }: {
  journeyType: FlightJourneyType
  onJourneyTypeChange: (type: FlightJourneyType) => void
  flights: FlightSegment[]
  startDate: string
  onChange: (flights: FlightSegment[]) => void
}) {
  const [direction, setDirection] =
    useState<FlightSegment['direction']>('onward')

  const segments = flights.filter(f => f.direction === direction)

  function update(id: string, patch: Partial<FlightSegment>) {
    onChange(flights.map(f => f.id === id ? { ...f, ...patch } : f))
  }

  function add() {
    const previous = segments.at(-1)

    onChange([...flights, {
      id: crypto.randomUUID(),
      direction,
      airline: '',
      flightNumber: '',
      cabin: 'Economy',
      from: null,
      connectsToPrevious: false,
      to: null,
      departureDate: previous?.arrivalDate ||
        (direction === 'onward' ? startDate : ''),
      departureTime: '',
      arrivalDate: '',
      arrivalTime: '',
      departureTerminal: '',
      arrivalTerminal: '',
      baggage: '',
    }])
  }

  return <section className={styles.root}>
    <header className={styles.heading}>
      <h2>Flight Planner</h2>
      <button type="button" onClick={add}>+ Add Flight</button>
    </header>


    <div className={styles.tabs}>
      {([
        ['one-way','One-way'],
        ['round-trip','Round trip'],
        ['multi-city','Multi-city']
      ] as const).map(([type,label]) =>
        <button type="button" key={type}
          aria-pressed={journeyType === type}
          onClick={() => onJourneyTypeChange(type)}>
          {label}
        </button>
      )}
    </div>

    <p className={styles.credit}>
      {journeyType === 'one-way'
        ? 'Add your onward flight and any connecting segments.'
        : journeyType === 'round-trip'
          ? 'Add onward, return and optional internal flights.'
          : 'Add independent flights between cities or countries.'}
    </p>

    <nav className={styles.tabs}>
      {(['onward', 'return', 'internal'] as const).map(d =>
        <button type="button" key={d}
          aria-pressed={direction === d}
          onClick={() => setDirection(d)}>
          {d === 'internal' ? 'Internal Flights' :
            d === 'onward' ? 'Onward Journey' : 'Return Journey'}
          {' · '}{flights.filter(f => f.direction === d).length}
        </button>
      )}
    </nav>

    {!segments.length && <p className={styles.empty}>
      Add a flight segment to begin.
    </p>}

    {segments.map((f, index) => {
      const previous = segments[index - 1]
      const connection = previous ? layover(previous, f) : null

      return <div key={f.id}>
        {previous && <label className={styles.connection}>
          <input type="checkbox"
            checked={f.connectsToPrevious === true}
            onChange={e => update(f.id, {
              connectsToPrevious:e.target.checked
            })}/>
          {' '}Connecting flight from previous segment
        </label>}

        {previous && f.connectsToPrevious && <div className={styles.connection}>
          {connection !== null
            ? `Layover at ${f.from?.city || f.from?.code} · ${durationLabel(connection)}`
            : 'Connection details pending or separate airports'}
        </div>}

        <article className={styles.segment}>
          <header className={styles.heading}>
            <strong>Segment {String(index + 1).padStart(2, '0')}</strong>
            <span>{durationLabel(flightDuration(f))}</span>
            <button type="button" onClick={() => {
              if (window.confirm('Remove this flight segment?'))
                onChange(flights.filter(x => x.id !== f.id))
            }}>Remove</button>
          </header>

          <div className={styles.fields}>
            <label>Airline
              <input value={f.airline}
                onChange={e => update(f.id, {airline:e.target.value})}/>
            </label>

            <label>Flight number
              <input value={f.flightNumber} placeholder="EK 543"
                onChange={e => update(f.id, {
                  flightNumber:e.target.value.toUpperCase()
                })}/>
            </label>

            <label>Cabin class
              <select value={f.cabin} onChange={e => update(f.id, {
                cabin:e.target.value as FlightSegment['cabin']
              })}>
                {['Economy','Premium Economy','Business','First'].map(c =>
                  <option key={c}>{c}</option>
                )}
              </select>
            </label>

            <label>Baggage
              <input value={f.baggage} placeholder="Confirmed allowance"
                onChange={e => update(f.id,{baggage:e.target.value})}/>
            </label>

            <AirportSearch label="Departure airport" value={f.from}
              onChange={from => update(f.id,{from})}/>

            <label>Departure date
              <input type="date" value={f.departureDate}
                onChange={e => update(f.id,{
                  departureDate:e.target.value,
                  arrivalDate:f.arrivalDate || e.target.value
                })}/>
            </label>

            <label>Departure time
              <input type="time" value={f.departureTime}
                onChange={e => update(f.id,{departureTime:e.target.value})}/>
            </label>

            <label>Terminal
              <input value={f.departureTerminal}
                onChange={e => update(f.id,{departureTerminal:e.target.value})}/>
            </label>

            <AirportSearch label="Arrival airport" value={f.to}
              onChange={to => update(f.id,{to})}/>

            <label>Arrival date
              <input type="date" value={f.arrivalDate}
                onChange={e => update(f.id,{arrivalDate:e.target.value})}/>
            </label>

            <label>Arrival time
              <input type="time" value={f.arrivalTime}
                onChange={e => update(f.id,{arrivalTime:e.target.value})}/>
            </label>

            <label>Terminal
              <input value={f.arrivalTerminal}
                onChange={e => update(f.id,{arrivalTerminal:e.target.value})}/>
            </label>
          </div>
        </article>
      </div>
    })}

    <small className={styles.credit}>
      All times are local to the respective airports.
      Enter verified flight schedules.
      Airport data: <a href="https://airportdata.dev/"
        target="_blank" rel="noreferrer">Airport Data JS</a> · CC BY 4.0.
    </small>
  </section>
}
