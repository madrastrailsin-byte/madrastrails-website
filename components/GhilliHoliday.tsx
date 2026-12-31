import Link from 'next/link'
import s from './GhilliHoliday.module.css'

const destinations = [
  {
    name: 'Maldives',
    number: '01',
    tamil: 'fly;', tamilLabel: 'கடல்',
    tagline: 'Escape to the blue.',
    reason: 'For unhurried island days, turquoise lagoons, extraordinary marine life and overwater escapes.',
  },
  {
    name: 'Sri Lanka',
    number: '02',
    tamil: 'jPT', tamilLabel: 'தீவு',
    tagline: 'Across the ocean.',
    reason: 'A nearby escape that brings ancient heritage, tea country, wildlife and beautiful coastlines together.',
  },
  {
    name: 'Thailand',
    number: '03',
    tamil: 'Rw;Wyh', tamilLabel: 'சுற்றுலா',
    tagline: 'Let the adventure begin.',
    reason: 'For travellers seeking tropical islands, vibrant street food, night markets and exciting experiences.',
  },
]

export default function GhilliHoliday() {
  return (
    <main className={s.cinema}>
      <nav className={s.navigation}>
        <Link href="/" className={s.brandLogo} aria-label="MadrasTrails™ Home">
          <img src="/images/brand/madrastrails-home-logo.png" alt="MadrasTrails" />
          <span className={s.brandTM} aria-hidden="true">™</span>
        </Link>
        <Link href="/#holiday-edit" className={s.collectionReturn}>
          <span>←</span> ALL COLLECTIONS
        </Link>
      </nav>

      <header className={s.hero}>
        <div className={s.heroCopy}>
        <div className={s.kicker}>
          MADRASTRAILS PRESENTS
        </div>

        <div className={s.tamil} lang="ta" aria-label="போலாமா?">Nghyhkh?</div>

        <h1 className={s.title}>
          <span>PASSPORT</span>
          <strong>& GO!</strong>
        </h1>

        <div className={s.subtitle}>
          THREE DESTINATIONS. ONE GREAT ESCAPE.
        </div>

        <div className={s.marquee}>
          <span>★</span> THE WORLD IS YOUR PLAYGROUND <span>★</span>
        </div>
      </div>
        <div className={s.chase} aria-hidden="true">
          <div className={s.chaseMountains} />
          <div className={s.chaseTrees} />
          <div className={s.chaseRoad} />
          <div className={s.chaseShadow} />
          <div className={s.chaseDust}>{Array.from({length: 12}, (_, i) => <b key={i} />)}</div>
          <div className={s.chaseCar}>
            <img src="/images/retro/ghilli/gypsy.png" alt="" draggable={false} />
            <b className={s.wheelFront} /><b className={s.wheelRear} />
          </div>
        </div>
      </header>

      <section className={s.arcade} aria-labelledby="arcade-title">
        <div className={s.arcadeHeading}>
          <small>THE NEXT ADVENTURE</small>
          <h2 id="arcade-title">SELECT YOUR <strong>WORLD</strong></h2>
          <p lang="ta" aria-label="மூன்று பாதைகள். முடிவில்லா பயணங்கள்.">%d;W ghijfs;. Kbtpy;yh gazq;fs;.</p>
        </div>
        <div className={s.arcadeWorlds}>
          {destinations.map((destination, index) => {
            const kind = ['maldives', 'sri-lanka', 'thailand'][index]
            return (
              <Link key={destination.name}
                href={`/journeys?destination=${encodeURIComponent(destination.name)}#holiday`}
                className={s.arcadeWorld} data-world={index}>
                <div className={s.worldLandscape} aria-hidden="true">
                  <img className={s.worldBackground} src={`/images/retro/ghilli/arcade/${kind}-landscape.webp`} alt="" draggable={false} />
                  <img className={s.worldVehicle} data-kind={kind} src={`/images/retro/ghilli/arcade/${kind}-vehicle.png`} alt="" draggable={false} />
                  {index !== 1 && <div className={s.worldWater}><i/><i/><i/><i/><i/></div>}
                  <div className={s.worldAtmosphere} />
                </div>
                <div className={s.worldTitle}>
                  <span lang="ta" aria-label={destination.tamilLabel}>{destination.tamil}</span>
                  <h3>{destination.name}</h3>
                  <p>{destination.tagline}</p>
                </div>
                <p className={s.worldReason}>{destination.reason}</p>
              </Link>
            )
          })}
        </div>
        <div className={s.arcadePrompt}>
          <span>★</span> YOUR JOURNEY. YOUR RULES. <span>★</span>
        </div>
      </section>
    </main>
  )
}
