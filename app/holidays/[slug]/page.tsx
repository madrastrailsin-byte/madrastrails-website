import { publicMetadata } from '@/lib/publicMetadata'
import ChasingSeasons from '@/components/ChasingSeasons'
import GhilliHoliday from '@/components/GhilliHoliday'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { collections } from '@/components/holidayCollections'
import HolidaySticker from '@/components/HolidaySticker'
import s from '@/components/HolidayJournal.module.css'

type Props = { params: Promise<{ slug: string }> }

export function generateStaticParams() {
  return collections.map(({ slug }) => ({ slug }))
}

async function findCollection({params}: Props) {
  const {slug} = await params
  return collections.find(item => item.slug === slug) ?? notFound()
}

export async function generateMetadata(props: Props) {
  const {slug, title, intro} = await findCollection(props)
  return publicMetadata(`/holidays/${slug}`, title.join(' ') + ' | The Holiday Edit', intro)
}

export default async function HolidayPage(props: Props) {
  const item = await findCollection(props)
  if (item.slug === 'passport-and-go') return <GhilliHoliday />
  if (item.slug === 'chasing-seasons') return <ChasingSeasons />
  const index = collections.indexOf(item)
  const next = collections[(index + 1) % collections.length]
  return (
    <main className={s.journal}>
      <nav aria-label="Holiday navigation">
        <Link href="/">MadrasTrails</Link>
        <Link href="/#holiday-edit">All collections</Link>
      </nav>
      <article>
        <HolidaySticker slug={item.slug} />
        <div>
          <small>The Holiday Edit　/　0{index+1}</small>
          <h1>{item.title[0]} <i>{item.title[1]}</i></h1>
          <p>{item.intro}</p>
          {item.places.map(([place,note],i) => (
            <details key={place} name="destination" open={i===0}>
              <summary>{place}</summary>
              <p>{note}</p>
              <Link href={`/journeys?destination=${encodeURIComponent(place)}#holiday`}>Explore this journey</Link>
            </details>
          ))}
        </div>
      </article>
      <footer>
        <Link href={`/holidays/${next.slug}`}>Next collection　<i>{next.title.join(' ')}</i></Link>
      </footer>
    </main>
  )
}
