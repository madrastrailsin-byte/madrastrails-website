import type { Metadata } from 'next'
import Image from 'next/image'
import CandyRoom from '../CandyRoom'
import s from './MadrasHQ.module.css'
import CrewCast from './CrewCast'
import { EditionMotion, EditionInteractiveTile } from './EditionMotion'
import EditionFitText from './EditionFitText'

export const metadata: Metadata = {
  alternates: {canonical:null},
  title: "Our Story",
  description: 'Meet the people behind MadrasTrails and discover our approach to personalised international travel.',
  robots: { index: false, follow: false }
}

const team = [
  {
    id: 'gideon',
    name: 'Gideon',
    number: '01',
    designation: 'Founder',
    tag: 'VISION & INNOVATION',
    intro: 'Travel-na, it should never be one-size-fits-all.',
    bio: 'Brings together creativity, business strategy and travel design to build a brand that makes international holidays more personal and engaging.',
    responsibilities: [
      'Brand direction',
      'Business strategy',
      'Travel design & innovation',
      'Customer experience'
    ]
  },
  {
    id: 'geetha',
    name: 'Geetha',
    number: '02',
    designation: 'Co-founder & Managing Director',
    tag: 'LEADERSHIP & GROWTH',
    intro: 'Nalla idea mattum podhadhu. Strong execution-um venum.',
    bio: 'Brings structure, financial direction and strategic leadership to MadrasTrails, guiding the business towards sustainable growth.',
    responsibilities: [
      'Business leadership',
      'Financial planning',
      'Investments',
      'Strategic partnerships'
    ]
  },
  {
    id: 'sree',
    name: 'Sree',
    number: '03',
    designation: 'Head of Customer Partnerships',
    tag: 'CUSTOMER EXPERIENCE',
    intro: 'First, unga requirements-a purinjukkanum.',
    bio: 'Connects with travellers, understands their preferences and works with the planning team to create holidays that suit them.',
    responsibilities: [
      'Customer relationships',
      'Travel consultations',
      'Client requirements',
      'Customer coordination'
    ]
  },
  {
    id: 'subi',
    name: 'Subi',
    number: '04',
    designation: 'Head of Operations & Strategy',
    tag: 'OPERATIONS & STRATEGY',
    intro: 'Plan panniyachu. Ippo action!',
    bio: 'Coordinates suppliers, travel arrangements and operational details to turn personalised itineraries into well-organised journeys.',
    responsibilities: [
      'Travel operations',
      'Supplier partnerships',
      'Travel logistics',
      'Itinerary execution'
    ]
  }
] as const

export default function Story() {
  return (
    <CandyRoom theme="story" label="Our Story">
      <div className={s.hq}>

        {/* 01 — THE MADRAS IDENTITY */}
        <section className={s.identity}>
  <EditionMotion>

    <header className={s.editionMast}>
      <span>MADRASTRAILS / OUR STORY</span>
      <span>ESTD. 2026</span>
    </header>

    <div className={s.editionCover}>

      <div className={s.editionHeadline}>
        <span className={s.editionKicker}>
          INTERNATIONAL TRAVEL. LOCAL UNDERSTANDING.
        </span>

        <h1>
          <span className={s.editionMadras}><EditionFitText text="MADRAS BASED." kinetic/></span>
          <span className={s.editionWorld}><EditionFitText text="WORLD READY." kinetic/></span>
        </h1>

        <div className={s.editionIntro}>
          <h2>Namma ooru. Unga ulagam.</h2>
          <p>
            International holidays designed around your interests,
            your budget and your way of travelling.
          </p>
        </div>
      </div>

      <div className={s.editionArtwork}>
        <div className={s.editionPicture}>
          <Image
            src="/images/intro-madras-central.png"
            alt="Madras heritage architecture"
            fill
            preload
            sizes="(max-width:700px) 90vw, 35vw"
            className={s.editionImage}
          />
          <div className={s.editionPrint} aria-hidden="true"/>

        </div>

        <div className={s.editionOrigin}>
          <strong>044.</strong>
          <div>
            <span>LOCAL ROOTS.</span>
            <small>BEYOND BOUNDARIES</small>
          </div>
        </div>
      </div>

    </div>

    <div className={s.editionFeatures}>

      <EditionInteractiveTile
        className={s.editionPersonal}
        variant="personal"
        label="TAILOR-MADE HOLIDAYS"
      >
        <h2>UNGA TRIP.<span><EditionFitText text="UNGA RULES." grow={1.08} stretch={1}/></span></h2>
        <div className={s.editionTileCopy}>
          <strong>Orey package, ellarukkum? Adhellam illa!</strong>
          <p>We customise your itinerary around your interests, budget and pace.</p>
        </div>
      </EditionInteractiveTile>

      <EditionInteractiveTile
        className={s.editionSorted}
        variant="sorted"
        label="ALL IN ONE PLACE"
      >
        <h2>ELLAME<span>SORTED.</span></h2>
        <div className={s.editionTileCopy}>
          <strong>Flight-ah? Stay-ah? Visa-ah?</strong>
          <p>Sightseeing, transfers-um serthu, ellame one team handles.</p>
        </div>
      </EditionInteractiveTile>

      <EditionInteractiveTile
        className={s.editionClear}
        variant="clear"
        label="KEEPING IT SIMPLE"
      >
        <h2>NO<span><EditionFitText text="GUESSWORK." grow={1.08} stretch={1}/></span></h2>
        <div className={s.editionTileCopy}>
          <strong>Plot twist padathula. Bill-la vendaam!</strong>
          <p>Clear costs, transparent inclusions and practical travel guidance.</p>
        </div>
      </EditionInteractiveTile>

    </div>
  </EditionMotion>
</section>

        {/* 02 — THE FOUNDERS */}
        <section className={s.founders}>
          <CrewCast people={team}/>
    <div className="candy-story-invitation">
      <strong>NOW YOU KNOW US. WHERE SHALL WE TAKE YOU?</strong>
      <a href="/plan">PLAN YOUR JOURNEY →</a>
    </div>
        </section>

      </div>
    </CandyRoom>
  )
}
