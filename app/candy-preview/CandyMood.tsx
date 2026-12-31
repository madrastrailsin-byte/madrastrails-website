'use client'

import { useState } from 'react'
import { useHydrated } from '@/components/useHydrated'
import Image from 'next/image'
import Link from 'next/link'
import s from './Candy.module.css'
import CandyMoodArt from './CandyMoodArt'

const moods = [
  {
    title: 'Adventure',
    symbol: 'ϟ',
    destination: 'Tanzania',
    headline: 'A LITTLE LESS ORDINARY',
    copy: 'Wild landscapes. Extraordinary encounters.',
    image: '/images/destinations/africa/tanzania.webp',
    color: '#FFD744',
    ink: '#173F37'
  },
  {
    title: 'Slow life',
    symbol: '☀',
    destination: 'Indonesia',
    headline: 'SWITCH OFF, LIVE MORE',
    copy: 'Island days. Peaceful mornings.',
    image: '/images/destinations/asia/indonesia.webp',
    color: '#F5A3BC',
    ink: '#762448'
  },
  {
    title: 'Culture',
    symbol: '✳',
    destination: 'Morocco',
    headline: 'DISCOVER THE UNEXPECTED',
    copy: 'Ancient traditions. Extraordinary cities.',
    image: '/images/destinations/africa/morocco.webp',
    color: '#A9D2F4',
    ink: '#214C82'
  },
  {
    title: 'Luxury',
    symbol: '✦',
    destination: 'Italy',
    headline: 'THE GOOD LIFE AWAITS',
    copy: 'Timeless elegance. Beautiful coastlines.',
    image: '/images/destinations/italy/italy-amalfi-coast-optimized.webp',
    color: '#C7E977',
    ink: '#214735'
  },

  {
    title: 'Foodie',
    symbol: '♨',
    destination: 'Thailand',
    headline: 'TASTE YOUR WAY AROUND',
    copy: 'Street food. Local flavours. Delicious discoveries.',
    image: '/images/destinations/asia/thailand.webp',
    color: '#FFAF78',
    ink: '#743B26'
  },
  {
    title: 'City Buzz',
    symbol: '✦',
    destination: 'Singapore',
    headline: 'CITY LIGHTS, BIG NIGHTS',
    copy: 'Iconic skylines. Vibrant streets. Endless discoveries.',
    image: '/images/home/hotels/marina-bay-sands.webp',
    color: '#DFC0EF',
    ink: '#54376D'
  }

]

const storageKey = 'mt:candy:travel-mood'

function savedMood() {
  if (typeof window === 'undefined') return 0
  try {
    const title = sessionStorage.getItem(storageKey)
    return Math.max(0, moods.findIndex(item => item.title === title))
  } catch {
    return 0
  }
}

export default function CandyMood() {
  const [choice, setChoice] = useState(savedMood)
  const active = useHydrated() ? choice : 0
  const mood = moods[active]

  return (
    <section className={s.moodClub} data-candy-doodle-surface="true">
      <div className={s.moodLabel}>
        <span>FIND YOUR TRAVEL STYLE</span>
        <span>PICK YOUR VIBE.</span>
      </div>



      <div className={s.moodControls}
        role="group" aria-label="Choose your travel mood">
<div className={s.moodHeading}><h2>WHAT&apos;S YOUR<br/><em>TRAVEL MOOD?</em></h2>





</div>
        {moods.map((item, i) => (
          <button key={item.title}
            type="button"
            aria-pressed={active === i}
            onClick={() => {
              setChoice(i)
              try {
                sessionStorage.setItem(storageKey, item.title)
              } catch { /* The selection still works when storage is disabled. */ }
            }}
            style={{
              backgroundColor: item.color,
              color: item.ink
            }}>
            <CandyMoodArt index={i}/>
            <strong>{item.title}</strong>
            <small>{active === i ? 'SELECTED' : 'EXPLORE'}</small>
          </button>
        ))}
      </div>

      <div key={active}
        className={s.moodResult}
        style={{
          backgroundColor: '#fff7e8',
          color: mood.ink
        }}>
        <div className={s.moodPhoto}>
          <Image src={mood.image}
            alt={mood.destination}
            fill
            sizes="(max-width: 760px) 90vw, 50vw"/>
        </div>

        <div className={s.moodCopy} aria-live="polite">
          <small>TRAVEL INSPIRATION / {mood.destination}</small>
          <h3>{mood.headline}</h3>
          <p>{mood.copy}</p>
          <Link href={`/experiences?mood=${encodeURIComponent(moods[active].title)}`}>
            Explore experiences
          </Link>
        </div>
      </div>


</section>
  )
}
