import {CandyPrivacyFooterControl} from './CandyPrivacyPlacement'
import SeasonHomePosition from './SeasonHomePosition'
import CandyLiveServiceLink from './CandyLiveServiceLink'
import TeamAccessPopover from '@/app/team/TeamAccessPopover'
import CandyStaticDoodles from './CandyStaticDoodles'
import CandyMadrasAuto from './CandyMadrasAuto'
import CandyLeaveCalendar from './CandyLeaveCalendar'
import CandyHolidaySky from './CandyHolidaySky'
import CandyServiceArt from './CandyServiceArt'
import CandyServiceCinema from './CandyServiceCinema'
import { CandyHeroLogo, CandyHeroCinema, CandyHeroMotionControl } from './CandyHeroShowreel'
import CandyEditorialMotion from './CandyEditorialMotion'
import CandyFooterContact from './CandyFooterContact'
import CandyNav from './CandyNav'
import CandyCarousel from './CandyCarousel'
import CandyMood from './CandyMood'
import CandyExpress from './CandyExpress'
import CandyMotion from './CandyMotion'
import Link from 'next/link'
import Image from 'next/image'
import s from './Candy.module.css'

const photos = [{"src": "/images/destinations/japan/japan-mount-fuji-sunrise.webp", "name": "Japan Mount Fuji Sunrise"}, {"src": "/images/destinations/italy/italy-amalfi-coast-optimized.webp", "name": "Italy Amalfi Coast Optimized"}, {"src": "/images/destinations/africa/egypt.webp", "name": "Egypt"}, {"src": "/images/destinations/asia/indonesia.webp", "name": "Indonesia"}, {"src": "/images/destinations/africa/kenya.webp", "name": "Kenya"}, {"src": "/images/destinations/turkiye/turkey.webp", "name": "Turkey"}, {"src": "/images/destinations/greece/greece-mykonos-hero.webp", "name": "Greece Mykonos Hero"}]

const services = [
  ['flight', 'Flights', 'Window seat energy.', '/services?service=flights'],
  ['stay', 'Stays', 'Check in. Switch off.', '/services?service=stays'],
  ['sun', 'Custom holidays', 'Your rules. Your route.', '/services?service=custom-holidays'],
  ['passport', 'Visas', 'More stamps, less stress.', '/services?service=visas'],
  ['shield', 'Insurance', 'Go with peace of mind.', '/services?service=insurance'],
  ['money', 'Forex', 'Money that travels.', '/services?service=forex'],
] as const

const photoSizes = [
  '(max-width: 760px) 90vw, (max-width: 1720px) 48vw, 820px',
  '(max-width: 760px) 48vw, (max-width: 1720px) 28vw, 480px',
  '(max-width: 760px) 75vw, (max-width: 1720px) 42vw, 720px',
  '(max-width: 760px) 75vw, (max-width: 1720px) 42vw, 720px',
  '(max-width: 760px) 75vw, (max-width: 1720px) 42vw, 720px',
  '(max-width: 760px) 90vw, (max-width: 1720px) 48vw, 800px',
  '(max-width: 760px) 90vw, (max-width: 1720px) 48vw, 800px',
]

function Photo({ index, className, priority = false }: { index: number; className?: string; priority?: boolean }) {
  const p = photos[index]
  return <div className={`${s.photo} ${className || ''}`}><Image src={p.src} alt={`Travel scenery: ${p.name}`} fill sizes={photoSizes[index] ?? "100vw"} preload={priority}/></div>
}


export const metadata = {
  title: "Personalised International Holidays from Chennai",
  description: "Explore tailor-made international holidays, travel experiences, flights, stays and visa assistance with MadrasTrails.",
  alternates: {canonical:null},
  robots: {index:false,follow:false}
}

export default function CandyPreview() {
  return (
    <main data-candy-standard="true" className={s.candy} data-candy-preview data-candy-editorial><SeasonHomePosition/><CandyEditorialMotion/><CandyStaticDoodles/>
      <CandyMotion />
      <section className={`${s.hero} ${s.surface}`} data-candy-doodle-surface="true">
        <header className={s.header}>
          <Link className={s.brand} href="/" aria-label="MadrasTrails home"><CandyHeroLogo/></Link>
          <CandyNav />
          <div className={s.headerActions}>
            <div className={s.headerRight}><Link className={s.navCta} href="/plan">Plan your trip</Link>
          <TeamAccessPopover /></div>
          </div>
        </header>
        <div className={s.heroGrid}><CandyHeroMotionControl/>
          <div className={s.heroCopy}>
            <div className={s.eyebrow}>MADE IN MADRAS · MADE FOR THE WORLD</div>
            <h1><span className={s.heroGo}>GO</span><em>WHERE?</em><span>EVERYWHERE</span></h1>
            <p>Big holidays. Little moments. A world beyond the usual. Travel like a local, wherever life takes you.</p>
            <div className={s.heroActions}><Link className={s.button} href="/plan">Find my next trip</Link><Link prefetch={false} href="/destinations" className={s.textLink}>Explore the world</Link></div>
          </div>
          <div className={s.heroArt}><CandyHeroCinema/>
<div className={s.heroSlogan} role="img" aria-label="Pack. Fly. Repeat."><div className={s.sloganWord} aria-hidden="true"><span>P</span><span>A</span><span>C</span><span>K</span><span>.</span></div><div className={s.sloganWord} aria-hidden="true"><span>F</span><span>L</span><span>Y</span><span>.</span><span>.</span></div><div className={s.sloganWord} aria-hidden="true"><span>R</span><span>E</span><span>P</span><span>E</span><span>A</span><span>T</span><span>.</span><span>.</span><span>.</span></div></div>

    <div className={s.leaveApproved}>
        <small>OFFICIALLY</small>
        <strong>LEAVE<br/>APPROVED!</strong>
    </div>
          </div>
        </div>
        <div className={s.heroBottom}><span>THE GREAT ESCAPE</span><span>SCROLL FOR A CHANGE OF SCENERY</span><span>MADRAS • EARTH</span></div>


</section>

      <section className={s.services} id="services" data-candy-doodle-surface="true">
        <div className={s.serviceHeading}>
      <div className={s.serviceCampaignDecor} aria-hidden="true">

<svg data-art="flight" viewBox="0 0 340 100">
  <path d="M5 72 C55 95 85 15 145 39 S240 93 260 35 Q263 4 235 15 Q208 40 269 65 T337 45"
    fill="none" stroke="#175653" strokeWidth="2" strokeDasharray="6 6"/>
  <g transform="translate(103 39) rotate(55) scale(.85)" fill="#D9A022">
    <path d="M0 -29
    C-4 -29 -5 -23 -5 -15
    L-5 -5 -29 10 -29 16
    L-5 7 -4 20 -12 26 -12 30
    L0 26 12 30 12 26 4 20
    L5 7 29 16 29 10 5 -5
    L5 -15 C5 -23 4 -29 0 -29Z"/>
</g>
</svg>

<svg data-art="camera" viewBox="0 0 110 100">
  <g transform="rotate(-12 55 50)">
    <rect x="7" y="23" width="96" height="67" rx="12" fill="#E8C996" stroke="#FFF0D2" strokeWidth="7"/>
    <rect x="30" y="10" width="35" height="22" rx="5" fill="#E8C996" stroke="#243D39" strokeWidth="3"/>
    <rect x="12" y="28" width="86" height="55" rx="7" fill="#276B64" stroke="#243D39" strokeWidth="3"/>
    <circle cx="55" cy="55" r="25" fill="#173C3B" stroke="#E8C996" strokeWidth="5"/>
    <circle cx="55" cy="55" r="15" fill="#102C30" stroke="#527D78" strokeWidth="3"/>
    <circle cx="49" cy="49" r="5" fill="#91B7AF"/>
    <rect x="77" y="33" width="13" height="8" rx="2" fill="#F4DCA9"/>
  </g>
</svg>

<svg data-art="stamp" viewBox="0 0 100 120">
  <g transform="rotate(12 50 60)">
    <rect x="7" y="7" width="86" height="106" rx="6"
      fill="#FFF0D2" stroke="#BAA27C" strokeWidth="2" strokeDasharray="3 4"/>
    <rect x="17" y="17" width="66" height="86" fill="#F1C75C"/>
    <circle cx="62" cy="47" r="19" fill="#E48A35"/>
    <path d="M17 76 Q35 67 50 76 T83 76 V103 H17Z" fill="#388C85"/>
    <path d="M17 88 Q35 80 50 88 T83 88" fill="none" stroke="#B9D6AF" strokeWidth="3"/>
    <path d="M38 81 Q45 54 35 38" fill="none" stroke="#175653" strokeWidth="6"/>
    <path d="M35 38 Q12 23 18 49 Q22 33 35 38
    Q35 14 58 27 Q42 26 35 38 Q62 30 66 49 Q51 36 35 38Z" fill="#175653"/>
  </g>
</svg>



</div>
      <div className={s.serviceCampaignHeadline}>
        <div className={s.serviceCampaignLabel}>THE MADRASTRAILS WAY</div>
        <h2>YOU DREAM<br/><em>WE SORT IT</em></h2>
      </div><CandyServiceCinema /></div>
        <div className={s.serviceGrid}>{services.map(([kind,title,copy,href])=><CandyLiveServiceLink href={href} key={kind} className={s.serviceCard}><div className={s.serviceTop}></div><CandyServiceArt kind={kind}/><strong>{title}</strong><small>{copy}</small></CandyLiveServiceLink>)}</div>


</section>

      <CandyExpress />
      <div className={s.raceCut} aria-hidden="true" />
      <section className={`${s.places} ${s.surface}`} id="places" data-candy-doodle-surface="true">
        <div className={s.sectionLabel}><span>PICK YOUR PLAYGROUND</span><span>THE WORLD IS CALLING.</span></div>
        <div className={s.placesGrid}>
          <div className={s.placesCopy}><h2>ENGA{' '}<br/><em>POLAM?</em>
<span data-place-bubble="left">EPPO POLAM?</span>
<span data-place-bubble="right">EPDI POLAM?</span>
</h2><p data-side="left" data-place-side="left">
        <strong>Mountain air</strong><br/>or city lights?
    </p>
    <p data-side="right" data-place-side="right">
        <strong>A little adventure</strong><br/>or a lot of nothing?
    </p><Link className={s.darkButton} href="/destinations">Discover destinations</Link></div>
          <CandyCarousel className={s.placeCards} label="Destination ideas">{[2,3,4].map((p,i)=><Link href={`/destinations?country=${["egypt","indonesia","kenya"][i]}&from=discover`} className={s.placeCard} data-candy-card="" key={p}><Photo index={p}/><div className={s.placeCaption}><span>{['EGYPT','INDONESIA','KENYA'][i]}</span><strong>{['The scenic route','Slow days','Into the wild'][i]}</strong></div></Link>)}
    <Link href="/destinations?country=japan&from=discover" className={s.placeCard} data-candy-card="">
      <div className={s.photo}>
        <Image src="/images/destinations/japan/japan-mount-fuji-sunrise.webp" alt="JAPAN" fill sizes="(max-width: 760px) 75vw, 18vw"/>
      </div>
      <div className={s.placeCaption}>
        <span>JAPAN</span>
        <strong>Beyond the ordinary</strong>
      </div>
    </Link>

    <Link href="/destinations?country=greece&from=discover" className={s.placeCard} data-candy-card="">
      <div className={s.photo}>
        <Image src="/images/destinations/greece/greece-mykonos-hero.webp" alt="GREECE" fill sizes="(max-width: 760px) 75vw, 18vw"/>
      </div>
      <div className={s.placeCaption}>
        <span>GREECE</span>
        <strong>Island time</strong>
      </div>
    </Link>
    </CandyCarousel>
        </div>
        <div className={s.placeFoot}>LESS ORDINARY <span>MORE EXTRAORDINARY</span></div>


</section>

      <div className={s.moodRaceCut} aria-hidden="true" />
      <CandyMood />
      <div className={s.candyWave} aria-hidden="true" />
      <section className={s.holidays} id="holidays" data-candy-doodle-surface="true">
        <div className={s.sectionLabel}><span>TAILOR-MADE HOLIDAYS</span><span>MEMORIES OVER THINGS.</span></div>
        <div className={s.holidayGrid}><CandyHolidaySky/>
          <div className={s.holidayPhoto}><Photo index={5}/><div className={s.holidayBadge}>100%<small>HOLIDAY MODE</small></div><div className={s.holidayCaption}>A LITTLE FURTHER FROM THE EVERYDAY. <span>✳</span></div></div>

<div className={s.holidayEscapeNote}>
  <strong>OUT OF OFFICE. INTO THE WORLD.</strong>
  <span>The best stories happen away from home.</span>
</div>
<div className={s.holidayCopy}><span className={s.kicker}>WHATEVER YOUR VIBE.</span><h2>GOOD<br/>DAYS <em>GO</em><br/><em>PLACES</em></h2><p>From intimate escapes to family adventures, every journey is designed around you.</p><div className={s.holidayBrowse}>
  <div className={s.pills}>
    <span>FAMILY HOLIDAYS</span>
    <span>BESPOKE ESCAPES</span>
    <span>COUPLES &amp; HONEYMOONS</span>
  </div>
  <Link href="/holidays"
    className={s.holidayBrowseButton}>
    EXPLORE HOLIDAYS →
  </Link>
</div>
<Link href="/journeys" className={s.collectiblePass}>
  <div className={s.passMain}>
    <small>MADRASTRAILS · BESPOKE JOURNEYS</small>
    <strong>MAA / WORLD</strong>
    <span>Browse sample journeys</span>
  </div>
  <div className={s.passStub} aria-hidden="true">
    <b>GO!</b>
    <i/>
  </div>
</Link>
</div>
        </div>


</section>

      <div className={s.calendarRaceCut} aria-hidden="true" />
      <section className={`${s.calendar} ${s.surface}`} data-candy-doodle-surface="true" id="chasing-seasons">
        <div className={s.sectionLabel}><span>THE ART OF TAKING LEAVE</span><span>12 MONTHS. ENDLESS POSSIBILITIES.</span></div>
        <div className={s.calendarTop}><h2>LEAVE IRUKKA?<br/><em>TRIP IRUKKU</em></h2><CandyLeaveCalendar/><Link className={s.darkButton} href="/seasons">Find your season</Link></div>
        <div className={s.seasons}>{[['JAN — MAR','01','Fresh starts','Ideas: Thailand or Sri Lanka'],['APR — JUN','02','Sun seekers','Ideas: Japan or Switzerland'],['JUL — SEP','03','Go a little wild','Ideas: Kenya or Indonesia'],['OCT — DEC','04','Finish in style','Ideas: Vietnam or UAE']].map(([months,n,title,copy])=><Link href={`/seasons?quarter=${n}`} key={n} className={s.season}><div><span>{months}</span></div><span className={s.seasonNo}>{["Q1","Q2","Q3","Q4"][Number(n)-1]}</span><strong>{title}</strong><small>{copy}</small></Link>)}</div>


</section>


      <section className={s.madrasCampaign} data-candy-doodle-surface="true">
        <div className={s.campaignLabel}>
          <span>MADRAS MADE. WORLD READY.</span>
          <span>CHENNAI TO EVERYWHERE</span>
        </div>

        <div className={s.campaignGrid}>
          <h2>OMR TO<br/><em>OMG</em></h2>

          <CandyMadrasAuto/><div className={s.campaignCopy}>



            <p>Traffic-la irundhu<br/>
              take-off varaikkum.</p>
            <small>Same city. Bigger dreams.</small>
            <Link href="/plan"
              className={s.campaignButton} data-candy-action="">
              Escape the everyday
            </Link>
          </div>
        </div>


</section>

      <div className={s.sportStride} aria-hidden="true" />
      <section className={s.desk} id="essentials" data-candy-doodle-surface="true">
<div className={s.sectionLabel}>
    <span>THE PRE-FLIGHT CHECKLIST</span>
    <span>TRAVEL SMARTER.</span>
</div>

<div className={s.deskHead}>
    <h2>BEFORE YOU GO.</h2>
    <p>Visa requirements. Currency rates.<br/>
        Everything sorted before take-off.</p>
</div>

<div className={s.deskDoors}>

    <Link className={s.deskDoor} data-candy-card="" data-tone="mango"
        href="/travel-desk?tool=visa">
        <div>
            <small>01 / VISA CONCIERGE</small>
            <strong>PASSPORT<br/>READY-AH?</strong>
            <p>Documents, requirements and guidance.</p>
            <span>Check visa guidance</span>
        </div>

        <div className={s.deskPassportArt} aria-hidden="true">
            <svg viewBox="0 0 110 145">
                <rect x="8" y="6" width="94" height="132"
                    rx="9" fill="#173B94"/>
                <rect x="4" y="2" width="94" height="132"
                    rx="9" fill="#254DC0"
                    stroke="#183C88" strokeWidth="2"/>
                <text x="51" y="28" textAnchor="middle"
                    fontSize="11" fontWeight="bold"
                    fill="#FFD744">PASSPORT</text>
                <g fill="none" stroke="#FFD744" strokeWidth="2.5">
                    <circle cx="51" cy="65" r="23"/>
                    <ellipse cx="51" cy="65" rx="10" ry="23"/>
                    <path d="M28 65H74M34 53H68M34 77H68"/>
                    <path d="M34 106H68M40 114H62"/>
                </g>
            </svg>
        </div>
    </Link>

    <Link className={s.deskDoor} data-candy-card="" data-tone="cobalt"
        href="/travel-desk?tool=forex">
        <div>
            <small>02 / CURRENCY DESK</small>
            <strong>MONEY<br/>ON THE MOVE.</strong>
            <p>Daily reference rates and currency converter.</p>
            <span>Check exchange rates</span>
        </div>

        <div className={s.deskCoinArt} aria-hidden="true">
            <svg viewBox="0 0 160 150">
                <circle cx="69" cy="65" r="53" fill="#B78A22"/>
                <circle cx="65" cy="59" r="53"
                    fill="#FFD744" stroke="#FFECA5" strokeWidth="4"/>
                <circle cx="65" cy="59" r="44" fill="none"
                    stroke="#D3A72D" strokeWidth="2"/>
                <text x="65" y="81" textAnchor="middle"
                    fontSize="65" fontWeight="900"
                    fill="#173D38">₹</text>
                <circle cx="121" cy="113" r="33" fill="#BC9F6A"/>
                <circle cx="118" cy="108" r="33"
                    fill="#FFF3D9" stroke="#D3B16A" strokeWidth="3"/>
                <text x="118" y="125" textAnchor="middle"
                    fontSize="46" fontWeight="900"
                    fill="#254DC0">$</text>
            </svg>
        </div>
    </Link>

</div>


</section>

      <section className={`${s.finale} ${s.surface}`} data-candy-doodle-surface="true">
<div className={s.finaleDoodles} aria-hidden="true">
<svg viewBox="0 0 1440 440" preserveAspectRatio="none">

<g fill="none" stroke="#63213E" strokeWidth="2"
    strokeLinecap="round" strokeLinejoin="round"
    opacity=".24">

    <g className={s.finaleFloatA}>
        <path d="M650 45L735 15L713 88L687 59Z
            M687 59L735 15M687 59L680 78L713 88"/>
    </g>

    <path className={s.finaleFlightTrail}
        d="M20 350C120 420 320 380 420 405
        S740 420 700 310S590 160 690 88"
        strokeDasharray="5 9"/>

    <g transform="translate(1280 45) rotate(12)">
        <rect width="75" height="100" rx="9"/>
        <circle cx="37" cy="40" r="22"/>
        <ellipse cx="37" cy="40" rx="10" ry="22"/>
        <path d="M15 40H59M22 27H52M22 53H52M22 78H52"/>
    </g>

    <g transform="translate(1320 275) rotate(-12)">
        <rect width="80" height="95" rx="10"/>
        <path d="M25 0V-15H55V0M17 0V95M63 0V95"/>
        <circle cx="40" cy="44" r="13"/>
    </g>

    <g transform="translate(1150 345) rotate(8)">
        <rect width="85" height="56" rx="9"/>
        <circle cx="43" cy="28" r="19"/>
        <circle cx="43" cy="28" r="12"/>
        <path d="M15 0V-10H35V0"/>
    </g>

    <g transform="translate(55 45)">
        <circle r="24"/>
        <path d="M0 -39V-32M0 32V39
            M-39 0H-32M32 0H39
            M-27 -27L-22 -22M27 27L22 22"/>
    </g>

    <path d="M1350 210Q1320 160 1350 125
        Q1380 160 1350 210Z"/>
    <circle cx="1350" cy="155" r="9"/>

    <path d="M700 375q15 -12 30 0t30 0t30 0
        M710 395q15 -12 30 0t30 0"/>

</g>

<g className={s.finaleFloatB}
    fill="#FFF3D9" opacity=".85">
    <path d="M750 120l6 15 15 6-15 6-6 15-6-15-15-6 15-6Z"/>
    <path d="M1230 215l5 12 12 5-12 5-5 12-5-12-12-5 12-5Z"/>
    <path d="M1050 45l4 10 10 4-10 4-4 10-4-10-10-4 10-4Z"/>
    <circle cx="690" cy="230" r="5"/>
    <circle cx="1390" cy="65" r="4"/>
    <circle cx="800" cy="380" r="5"/>
</g>

</svg>
</div>

        <div className={s.finalPhoto}><Photo index={6}/></div>
        <div className={s.finalCopy}><span className={s.kicker}>THE NEXT CHAPTER</span><h2>INNUM NERAYA<br/><em>ULAGAM IRUKKU</em></h2><p>Enough scrolling. Let’s make some memories.</p><Link className={s.button} href="/plan">Plan your journey</Link></div>
        <div className={s.finalStamp}>GO<br/>FEEL<br/>LIVE<span>✳</span></div>


</section>

      <div className={s.footerRaceCut} aria-hidden="true"><span /></div>
      <footer className={s.footer} id="contact" data-candy-doodle-surface="true">
        <CandyFooterContact />
        <div className={s.footerLegalBar}>
          <span>© {new Date().getFullYear()} MadrasTrails. All rights reserved.</span>
          <nav aria-label="Legal information" className={s.footerLegalNav}>
            <Link href="/terms-and-conditions">Terms &amp; Conditions</Link>
            <Link href="/privacy-policy">Privacy Policy</Link><CandyPrivacyFooterControl/>
            <Link href="/cancellation-and-refund-policy">Cancellation &amp; Refund Policy</Link>
          </nav>

        </div>


</footer>
    </main>
  )
}
