'use client'

import Link from 'next/link'
import { useState } from 'react'
import s from './ChasingSeasons.module.css'

const destinations = [
  { name: 'Japan', season: 'SPRING', tagline: 'Under a thousand blossoms.', description: 'Cherry blossoms, quiet Kyoto lanes and timeless mountain landscapes.' },
  { name: 'Britain', season: 'SUMMER', tagline: 'Take the countryside road.', description: 'Long summer days, peaceful lakes and picturesque villages.' },
  { name: 'Switzerland', season: 'AUTUMN', tagline: 'Where the mountains turn gold.', description: 'Golden Alpine forests, scenic railways and snow-capped peaks.' },
  { name: 'Finland', season: 'WINTER', tagline: 'Under the northern skies.', description: 'Snow-covered forests, Arctic landscapes and a chance to see the Northern Lights.' },
]

const seasons = ['spring', 'summer', 'autumn', 'winter'] as const

export default function ChasingSeasons() {
  const [season, setSeason] = useState<(typeof seasons)[number]>('spring')
  return (
    <main className={s.page}>
      <nav className={s.nav}>
        <Link href="/" className={s.brand}>
          <img src="/images/brand/madrastrails-home-logo.png" alt="MadrasTrails" />
          <sup>™</sup>
        </Link>
        <Link href="/#holiday-edit">← ALL COLLECTIONS</Link>
      </nav>

      <section className={s.hero} data-season={season}>
        <div className={s.seasonPanorama} aria-hidden="true">
          {seasons.map(value => <div key={value} data-landscape={value} className={s.seasonLandscape} style={{backgroundImage: `url(/images/retro/seasons/${value}-panorama.webp)`}} />)}
          <div className={s.railMotion}/>
        </div>
        <div className={s.seasonAtmosphere} aria-hidden="true">
          {Array.from({ length: 24 }, (_, i) => <i key={i} style={{ left: `${(i * 37) % 100}%`, top: `${(i * 19) % 90}%`, animationDelay: `${-i * .73}s`, animationDuration: `${7 + i % 6}s` }}/>) }
        </div>
        <div className={s.copy}>

    <div className={s.tamilTitle} lang="ta" aria-label="என்னோடு வா!">vd;NdhL th!</div>
          <h1>CHASING <em>SEASONS</em></h1>

          <div className={s.journeyPlaque}>A JOURNEY THROUGH FOUR SEASONS</div>
<div className={s.cinemaDialogue} lang="ta"
     aria-label="நான் இதை சொல்லியே ஆகணும்... இந்த உலகம் அவ்வளவு அழகு!">
  <span aria-hidden="true">ehd; ,ij nrhy;ypNa MfZk;...</span>
  <strong aria-hidden="true">,e;j cyfk; mt;tst; mof!</strong>
</div>

        <div className={s.seasonTrack} role="group" aria-label="Choose a season">
          {seasons.map(value => <button key={value} type="button" aria-pressed={season === value} onClick={() => setSeason(value)}>{value}</button>)}
        </div>
        </div>

        <div className={s.trainScene} aria-hidden="true">
          <div className={s.doorScenery}/>
          <img className={s.carriageArt} src="/images/retro/seasons/carriage.png" alt="" draggable={false}/>
          <div className={s.standingPlayer}>
            <img className={s.restPose} src="/images/retro/seasons/lean-rest.png" alt="" draggable={false}/>
            <img className={s.strumPose} src="/images/retro/seasons/lean-strum.png" alt="" draggable={false}/>
          </div>
        </div>

      </section>

      <section id="season-worlds" className={s.worlds}>
        <small>THE WORLD IN COLOUR</small>

<h2>FIND YOUR <strong>SEASON</strong></h2>
<p className={s.seasonTamilSubtitle} lang="ta"
   aria-label="நான்கு பருவங்கள். ஆயிரம் நினைவுகள்.">
  ehd;F gUtq;fs;. Mapuk; epidTfs;.
</p>

        <div className={s.grid}>
          {destinations.map((destination, index) => (
            <Link
              key={destination.name}
              href={`/journeys?destination=${encodeURIComponent(destination.name)}#holiday`}
              className={s.world}
              data-world={index}
            >
              <div className={s.art}/>
              <small>{destination.season}</small>
              <h3>{destination.name}</h3>
              <em>{destination.tagline}</em>
              <p>{destination.description}</p>
            </Link>
          ))}
        </div>

        <div className={s.closingPlaque}>
          <span>★</span>
          EVERY SEASON. A NEW ADVENTURE.
          <span>★</span>
        </div>
      </section>
    </main>
  )
}
