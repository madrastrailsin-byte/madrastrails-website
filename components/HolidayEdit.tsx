import Link from 'next/link'
import { collections, type HolidaySlug } from './holidayCollections'
import HolidaySticker from './HolidaySticker'
import s from './HolidayJournal.module.css'

const captions: Record<HolidaySlug, string> = {
  'passport-and-go': 'Leave your shoes at the jetty.',
  'beyond-the-ordinary': 'Follow the terraces into the hills of Ubud.',
  'festive-edit': 'Fill a basket for an Italian holiday feast.',
  'once-in-a-lifetime': 'Watch the first light reach the Mara.',
  'chasing-seasons': 'Look for the first snow on Fuji.',
  'family-adventures': 'Count the stars together under southern skies.',
}


const hoverCaptions: Record<HolidaySlug, string> = {
  'passport-and-go': 'Your next escape awaits.',
  'beyond-the-ordinary': 'Take the road less travelled.',
  'festive-edit': 'Celebrate somewhere extraordinary.',
  'once-in-a-lifetime': 'Make someday happen.',
  'chasing-seasons': "Follow nature's calendar.",
  'family-adventures': 'Make memories together.',
}

export default function HolidayEdit() {
  return (
    <section id="holiday-edit" aria-labelledby="edit-title" className={s.edit}>
      <h2 id="edit-title">The Holiday <i>Edit</i></h2>

      <nav aria-label="Holiday collections" className={s.shelf}>
        {collections.map(({slug, title}) => (
          <Link key={slug} href={`/holidays/${slug}`} className={s.collection}>
            <HolidaySticker slug={slug} />
            <span>{title[0]} <i>{title[1]}</i></span>
            <small className={s.captionReveal}>
              <span>{captions[slug]}</span>
              <span aria-hidden="true">{hoverCaptions[slug]}</span>
            </small>
          </Link>
        ))}
      </nav>
    </section>
  )
}
