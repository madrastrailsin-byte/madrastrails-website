import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import CandyRoom from '../CandyRoom'
import CandyRoomCallback from '../CandyRoomCallback'
import s from './HolidayMagazine.module.css'

export const metadata: Metadata = {
  alternates: {canonical:null},
  description: "Explore personalised family holidays, honeymoons, group trips and bespoke escapes.",
  title: "Tailor-Made Holidays",
  robots: { index: false, follow: false }
}

const cards = [
  {
    "id": "family",
    "name": "Family holidays",
    "headline": "TOGETHER IS BETTER.",
    "copy": "Kid-friendly experiences, comfortable stays and fun for every generation.",
    "places": "Singapore · Sri Lanka · Switzerland",
    "tone": "sky",
    "photo": "/images/destinations/asia/sri-lanka.webp"
  },
  {
    "id": "couples",
    "name": "Couples & honeymoons",
    "headline": "JUST US TWO.",
    "copy": "Romantic escapes, scenic stays and unforgettable moments together.",
    "places": "Maldives · Greece · Mauritius",
    "tone": "pink",
    "photo": "/images/destinations/greece/greece-mykonos-hero.webp"
  },
  {
    "id": "friends",
    "name": "Friends & groups",
    "headline": "GOOD COMPANY.",
    "copy": "Shared adventures, lively destinations and experiences made for the gang.",
    "places": "Thailand · Vietnam · UAE",
    "tone": "lime",
    "photo": "/images/destinations/asia/thailand.webp"
  },
  {
    "id": "bespoke",
    "name": "Luxury & bespoke",
    "headline": "YOUR TRIP. YOUR RULES.",
    "copy": "Handpicked stays, private experiences and personalised itineraries.",
    "places": "Italy · Japan · Seychelles",
    "tone": "lavender",
    "photo": "/images/destinations/italy/italy-amalfi-coast.jpg"
  },
  {
    "id": "solo",
    "name": "Solo escapes",
    "headline": "ME. MYSELF. WORLD.",
    "copy": "Independent exploration, cultural discoveries and flexible itineraries.",
    "places": "Japan · Vietnam · Türkiye",
    "tone": "mango",
    "photo": "/images/destinations/japan/atlas-autumn.webp"
  },
  {
    "id": "senior",
    "name": "Senior-friendly holidays",
    "headline": "NO RUSH. JUST JOY.",
    "copy": "Comfortable journeys, relaxed sightseeing and thoughtfully paced itineraries.",
    "places": "New Zealand · Sri Lanka · Singapore",
    "tone": "peach",
    "photo": "/images/destinations/new-zealand/rotorua-geothermal-landscape.webp"
  }
]

export default async function Holidays({
  searchParams
}: {
  searchParams: Promise<{ style?: string | string[] }>
}) {
  const { style } = await searchParams
  const selected = cards.find(card => card.id === style)
  const visibleCards = selected ? [selected] : cards

  return (
    <CandyRoom theme="holidays" label="Holiday Club">
      <div className={s.magazine}>

        <header className={s.masthead}>
          <div>
            <p className={s.kicker}>
              THE MADRASTRAILS HOLIDAY CLUB
            </p>
            <h1>{selected ? selected.name.toUpperCase() : <>GOOD DAYS. <em>GO PLACES.</em></>}</h1>
          </div>
          <div className={s.edition}>
            <strong>THE HOLIDAY EDIT.</strong>
            <span>Pick a holiday style to start planning.</span>
          </div>
        </header>

        <section className={s.features} data-holiday-view={selected?"single":"all"}
          aria-label="Your kind of holiday">

          {visibleCards.map((card, i) => (
            <Link
              key={card.id}
              id={`holiday-${card.id}`}
              href={`/plan?holiday=${card.id}`}
              className={s.feature}
              data-candy-card=""
              data-kind={card.id}
              data-tone={card.tone}
              data-selected={style === card.id}

            >
              <div className={s.photograph}>
                <Image
                  src={card.photo}
                  alt=""
                  fill
                  preload={i === 0}
                  sizes="(max-width:700px) 90vw, (max-width:1000px) 45vw, 40vw"
                />
                <span className={s.number}>
                  {String(i + 1).padStart(2, '0')}
                </span>
              </div>

              <div className={s.content}>
                <span className={s.category}>{card.name}</span>
                <h2>{card.headline}</h2>
                <p>{card.copy}</p>
                <span className={s.places}>{card.places}</span>
                {selected && <strong className={s.directPlan}>PLAN THIS HOLIDAY →</strong>}

              </div>
            </Link>
          ))}

        </section>

        <p className={s.note}>
          Holiday inspiration, not fixed packages.
          Every trip can be tailored to your preferences and availability.
        </p>

        <section className={s.callback} data-candy-card="">
          <div>
            <h2>LET’S TALK <em>HOLIDAYS.</em></h2>
            <p>Oru chinna chat. Big holiday plans.</p>
          </div>
          <CandyRoomCallback/>
        </section>

      </div>
    </CandyRoom>
  )
}
