'use client'
import { useEffect, useReducer, useRef, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import Navigation from '@/components/Navigation'
import { ArrowRight, Plus, X } from 'lucide-react'
import { worldDiscovery } from './discovery'
import { countryGuides } from './countryGuideData'
import { destinationMetadata } from '@/lib/destinations/metadata'
import type { JourneyWorld } from './ExperienceWorldScene'
import PaperTurn, { letters } from './PaperTurn'
import s from './Postcard.module.css'
import {
  motion,
  AnimatePresence,
  useSpring,
  useTransform,
  useReducedMotion,
} from 'framer-motion'
import italy from './postage/italy.jpg'
import maldives from './postage/maldives.jpg'
import nepal from './postage/nepal.jpg'
import japan from './postage/japan.jpg'
import france from './postage/france.jpg'
import indonesia from './postage/indonesia.jpg'
import singapore from './postage/singapore.jpg'
import kenya from './postage/kenya.jpg'
import italyEdge from './postage/italy.png'
import maldivesEdge from './postage/maldives.png'
import nepalEdge from './postage/nepal.png'
import japanEdge from './postage/japan.png'
import franceEdge from './postage/france.png'
import indonesiaEdge from './postage/indonesia.png'
import singaporeEdge from './postage/singapore.png'
import kenyaEdge from './postage/kenya.png'

const worlds: (JourneyWorld & {
  title: string
  description: string
})[] = [
  {
    id: 'local-flavours',
    title: 'Local Flavours',
    description:
      'Follow the scent of roasted spices through market lanes, then pull up a chair for recipes passed down around the family table.',
    background: '#21130f',
    ground: '#69402d',
    accent: '#efbd83',
    anchor: [0.05, 0.51, 0.98],
    haze: 0.19,
    secondaryAnchor: [-2.65, 1.0, -2.15],
  },
  {
    id: 'luxury-escapes',
    title: 'Luxury Escapes',
    description:
      'Wake to the hush of a private veranda and linger over breakfast. Discover intimate stays where the smallest details make the difference.',
    background: '#222b3f',
    ground: '#635354',
    accent: '#ffcd9a',
    anchor: [0.7, 0.36, 0.91],
    haze: 0.17,
    secondaryAnchor: [2.65, 0.91, -2.13],
  },
  {
    id: 'adventure',
    title: 'Adventure',
    description:
      'Take the steep trail, cross the ridge and pitch your tent under an open sky. See where a little effort can take you.',
    background: '#211915',
    ground: '#755744',
    accent: '#efb38d',
    anchor: [-0.43, 0.75, 1.03],
    haze: 0.22,
    secondaryAnchor: [-2.65, 1.05, -2.12],
  },
  {
    id: 'cultural-connections',
    title: 'Cultural Connections',
    description:
      'Walk beneath carved temple towers, step inside working studios and hear the stories that give these places their meaning.',
    background: '#231a14',
    ground: '#795f47',
    accent: '#f0cb94',
    anchor: [0.15, 1.67, 0.69],
    haze: 0.18,
    secondaryAnchor: [2.65, 0.96, -2.1],
  },
  {
    id: 'romance',
    title: 'Romance',
    description:
      'Make time for slow evenings, a table set for two and places you’ll remember for the moments you shared there.',
    background: '#25161d',
    ground: '#775358',
    accent: '#edb8c2',
    anchor: [0.23, 0.72, 0.53],
    haze: 0.17,
    secondaryAnchor: [-2.65, 1.35, -2.09],
  },
  {
    id: 'wellness',
    title: 'Wellness',
    description:
      'Begin with a quiet morning by the water and spend the day at your own pace, with time for gentle movement and deep rest.',
    background: '#12221f',
    ground: '#50695c',
    accent: '#b4d4c4',
    anchor: [0.12, 0.45, 0.58],
    haze: 0.15,
    secondaryAnchor: [2.76, 0.74, -2.02],
  },
  {
    id: 'family',
    title: 'Family',
    description:
      'Set up camp, swap stories by the fire and give curious travellers of every age something to discover together.',
    background: '#19211b',
    ground: '#556343',
    accent: '#edd2a1',
    anchor: [0.53, 0.63, 1.12],
    haze: 0.17,
    secondaryAnchor: [-2.65, 0.9, -2.08],
  },
  {
    id: 'wildlife-and-nature',
    title: 'Wildlife & Nature',
    description:
      'Listen for movement in the canopy, watch the water’s edge and let the forest set the pace of your day.',
    background: '#0d2019',
    ground: '#3c6247',
    accent: '#bad0a0',
    anchor: [0.63, 0.66, 0.96],
    haze: 0.21,
    secondaryAnchor: [2.65, 1.32, -2.06],
  },
]
const wrap = (n: number) => ((n % 8) + 8) % 8
import photo1 from './photos/1.jpg'
import photo10 from './photos/10.jpg'
import photo12 from './photos/12.jpg'
import photo14 from './photos/14.jpg'
import photo15 from './photos/15.jpg'
import photo17 from './photos/17.jpg'
import photo19 from './photos/19.jpg'
import photo21 from './photos/21.jpg'
import photo22 from './photos/22.jpg'
import photo23 from './photos/23.jpg'
import photo25 from './photos/25.jpg'
import photo27 from './photos/27.jpg'
import photo3 from './photos/3.jpg'
import photo30 from './photos/30.jpg'
import photo4 from './photos/4.jpg'
import photo7 from './photos/7.jpg'
import photo9 from './photos/9.jpg'
// Silhouettes follow the upper contours of the square centre crops.
const prints = [
  [photo4, photo3, 'Market morning', 'A pinch of spice', ''],
  [
    photo9,
    photo7,
    'After dusk',
    'Out over the blue',
    '0 45%,34% 45%,37% 41%,68% 41%,72% 45%,100% 45%',
  ],
  [
    photo12,
    photo10,
    'Into the mountains',
    'One more ridge',
    '0 20%,4% 17%,6% 18%,9% 15%,12% 16%,14% 12%,17% 14%,19% 11%,21% 14%,24% 15%,28% 19%,30% 18%,33% 23%,38% 24%,42% 30%,46% 30%,47% 27%,50% 26%,56% 33%,69% 40%,74% 38%,78% 34%,80% 33%,81% 30%,84% 28%,89% 29%,91% 32%,92% 40%,100% 40%',
  ],
  [
    photo15,
    photo14,
    'Under Mount Fuji',
    'Kyoto at dusk',
    '0 46%,29% 46%,38% 36%,44% 34%,54% 42%,74% 46%,74% 44%,83% 42%,85% 40%,94% 39%,96% 36%,96% 29%,97% 28%,97% 14%,96% 12%,97.5% 3%,99% 13%,99% 34%,100% 34%',
  ],
  [
    photo17,
    photo19,
    'Paris in pink',
    'By the sea',
    '0 43%,68% 43%,69% 20%,68.5% 17%,70% 13%,70.5% 7%,71% 13%,73% 17%,72% 20%,74% 43%,100% 43%',
  ],
  [
    photo21,
    photo22,
    'A quiet moment',
    'Still waters',
    '0 34%,44% 34%,48% 32%,48% 29%,46% 26%,45% 19%,47% 14%,53% 12%,57% 16%,58% 20%,56% 29%,56% 32%,61% 34%,100% 34%',
  ],
  [
    photo25,
    photo23,
    'Under canvas',
    'Around the fire',
    '0 22%,6% 26%,12% 35%,15% 40%,22% 39%,31% 37%,36% 37%,41% 36%,47% 38%,52% 38%,63% 43%,70% 44%,74% 47%,82% 48%,88% 46%,100% 46%',
  ],
  [
    photo30,
    photo27,
    'On safari',
    'At sundown',
    '0 40%,12% 40%,10% 36%,10% 32%,9.5% 30%,11% 26%,16% 20%,20% 17%,25% 16%,30% 15.5%,36% 17%,39% 17%,44% 15.5%,51% 15%,56% 16.5%,61% 16%,68% 16%,74% 18%,78% 23%,80% 28%,82% 35%,80% 40%,100% 40%',
  ],
] as const
const postage = {
  'local-flavours': {
    scan: italy,
    edge: italyEdge,
    label: 'Italy postage stamp, 1925',
  },
  'luxury-escapes': {
    scan: maldives,
    edge: maldivesEdge,
    label: 'Maldives postage stamp, 1909',
  },
  adventure: {
    scan: nepal,
    edge: nepalEdge,
    label: 'Nepal postage stamp, 1929',
  },
  'cultural-connections': {
    scan: japan,
    edge: japanEdge,
    label: 'Japan postage stamp, 1900',
  },
  romance: {
    scan: france,
    edge: franceEdge,
    label: 'France postage stamp, 1900',
  },
  wellness: {
    scan: indonesia,
    edge: indonesiaEdge,
    label: 'Indonesia postage stamp, 1955',
  },
  family: {
    scan: singapore,
    edge: singaporeEdge,
    label: 'Singapore postage stamp, 1949',
  },
  'wildlife-and-nature': {
    scan: kenya,
    edge: kenyaEdge,
    label: 'Kenya postage stamp, 1963',
  },
} as const
const order = [7, 0, 1, 2, 3, 4, 5, 6]
const initialDeck = {
  turn: 0,
  target: 0,
  direction: 1,
  serial: 0,
  moving: false,
}
type RequestTurn = { step: number } | { jump: number } | 'settled'

// Keep one sheet in flight. Accumulate relative moves against the pending
// destination, even when the reader reverses direction before landing.
function navigate(deck: typeof initialDeck, action: RequestTurn) {
  const target =
    action === 'settled'
      ? deck.target
      : 'step' in action
        ? deck.target + action.step
        : deck.turn + wrap(action.jump - deck.turn + 4) - 4
  if (deck.moving && action !== 'settled') return { ...deck, target }
  if (wrap(target) === wrap(deck.turn))
    return { ...deck, target: deck.turn, moving: false }
  return {
    turn: target,
    target,
    direction: Math.sign(target - deck.turn),
    serial: deck.serial + 1,
    moving: true,
  }
}
export default function ExperiencesClient() {
  const [{ turn, direction, serial }, dispatch] = useReducer(
    navigate,
    initialDeck,
  )
  const [reading, setReading] = useState(false)
  const [stop, setStop] = useState(-1)
  const dialog = useRef<HTMLDialogElement>(null)
  const reduced = useReducedMotion()
  const x = useSpring(0, { stiffness: 80, damping: 20 })
  const y = useSpring(0, { stiffness: 80, damping: 20 })
  const tilt = useTransform(x, [-1, 1], [-4, 4])
  const pitch = useTransform(y, [-1, 1], [3, -3])
  const nearX = useTransform(x, (v) => v * 18),
    nearY = useTransform(y, (v) => v * 9)
  const farX = useTransform(x, (v) => v * -5),
    farY = useTransform(y, (v) => v * -4)
  const i = order[wrap(turn)],
    world = worlds[i],
    stops = worldDiscovery[world.id].stops
  const [hero, snap, caption, note, outline] = prints[i]
  const stamp = postage[world.id]
  const photos = i === 0 ? [snap, hero] : [hero, snap]
  function open(n: number) {
    setStop(n)
    dialog.current?.showModal()
    dialog.current?.scrollTo(0, 0)
  }
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (dialog.current?.open || e.altKey || e.metaKey) return
      if (e.key === 'Escape' || e.key === 'ArrowRight' || e.key === 'ArrowLeft')
        setReading(false)
      if (e.key === 'ArrowRight') dispatch({ step: 1 })
      if (e.key === 'ArrowLeft') dispatch({ step: -1 })
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [])
  function select(next: RequestTurn) {
    setReading(false)
    dispatch(next)
  }
  return (
    <>
    <Navigation isHome postcard />
    <main
      className={s.desk}
      onPointerMove={(e) => {
        if (reduced || e.pointerType === 'touch') return
        x.set((e.clientX / innerWidth) * 2 - 1)
        y.set((e.clientY / innerHeight) * 2 - 1)
      }}
      onPointerLeave={() => {
        x.set(0)
        y.set(0)
      }}
    >
      <header>
        <div className={s.masthead}>
          <h1 aria-label="Experiences">
            <svg viewBox="0 0 89 66" aria-hidden="true">
              <path d="M84 14C90 1 69 0 54 6C35 13 29 30 49 32C23 34 10 55 27 61C42 67 68 56 77 45C62 58 39 64 32 58C23 50 42 33 59 32L60 30C37 32 48 12 62 6C73 1 87 3 82 13C79 19 69 22 68 18C66 14 75 9 84 9C65 5 38 27 23 26C11 26 8 17 16 14C10 16 8 27 23 27C42 27 68 4 85 10C76 8 65 14 67 19C69 24 81 21 84 14Z" />
            </svg>
            <span>xperiences</span>
          </h1>
          <p>The Living Postcard</p>
        </div>
      </header>
      <div className={s.space}>
        <AnimatePresence
          initial={false}
          custom={direction}
          onExitComplete={() => dispatch('settled')}
        >
          <PaperTurn
            key={serial}
            settle={serial > 0}
            index={i}
            image={stamp.scan.src}
            edge={stamp.edge.src}
            reading={reading}
            close={() => setReading(false)}
          >
            <motion.section
              aria-label={world.title}
              className={s.paper}
              style={{ rotateX: pitch, rotateY: tilt }}
              drag
              dragSnapToOrigin
              dragElastic={0.6}
              dragTransition={{ bounceDamping: 24, bounceStiffness: 220 }}
              onDragEnd={(_, info) => {
                const distance = info.offset.x + info.velocity.x * 0.14
                if (Math.abs(distance) > 100)
                  select({ step: -Math.sign(distance) })
              }}
              whileDrag={{ scale: 1.045, rotate: 3, cursor: 'grabbing' }}
              animate={{ rotate: -1 }}
              initial={false}
            >
              <article className={s.copy} aria-live="polite">
                <h2 data-act={i}>
                  {world.title.split(' ')[0]}{' '}
                  <em>{world.title.split(' ').slice(1).join(' ')}</em>
                </h2>
                <p>{world.description}</p>
                <button onClick={() => open(-1)}>
                  Explore destinations <ArrowRight size={18} />
                </button>
              </article>
              <div className={s.leaf}>
                <motion.button
                  className={s.hero}
                  style={{ x: farX, y: farY }}
                  aria-label={stops[i === 0 ? 1 : 0].title}
                  onClick={() => open(i === 0 ? 1 : 0)}
                >
                  <Image
                    draggable={false}
                    unoptimized
                    preload
                    src={hero}
                    alt={caption}
                    style={{
                      clipPath:
                        outline && i !== 1 && i !== 6
                          ? 'polygon(' + outline + ',100% 100%,0 100%)'
                          : undefined,
                    }}
                  />
                  <span className={s.pin}>
                    <Plus size={19} />
                  </span>
                </motion.button>
                <button
                  className={s.mark}
                  aria-label={'Read note from ' + letters[i][0]}
                  onClick={() => setReading(true)}
                >
                  <svg
                    aria-hidden="true"
                    className={s.cancel}
                    viewBox="0 0 120 36"
                  >
                    {[5, 13, 21, 29].map((y) => (
                      <path
                        key={y}
                        d={`M1 ${y} q15 -6 30 0 t30 0 t30 0 t28 0`}
                      />
                    ))}
                  </svg>
                  <Image
                    alt={stamp.label}
                    src={stamp.scan}
                    draggable={false}
                    unoptimized
                    style={{ maskImage: 'url(' + stamp.edge.src + ')' }}
                  />
                </button>
                <motion.button
                  className={s.snap}
                  style={{ x: nearX, y: nearY, rotate: 8 }}
                  whileHover={{ scale: 1.07, rotate: 4 }}
                  aria-label={stops[i === 0 ? 0 : 1].title}
                  onClick={() => open(i === 0 ? 0 : 1)}
                >
                  <Image draggable={false} src={snap} alt="" unoptimized />
                  <span>{note}</span>
                  <span className={s.pin}>
                    <Plus size={16} />
                  </span>
                </motion.button>
                {i === 0 && (
                  <motion.div className={s.bowl} style={{ x: nearX, y: nearY }}>
                    <Image draggable={false} src={photo1} unoptimized alt="" />
                  </motion.div>
                )}
              </div>
            </motion.section>
          </PaperTurn>
        </AnimatePresence>
        {[-1, 1].map((step) => (
          <button
            key={step}
            className={step < 0 ? s.previous : s.next}
            aria-label={step < 0 ? 'Previous experience' : 'Next experience'}
            onClick={() => select({ step })}
          >
            <svg viewBox="0 0 180 106" aria-hidden="true">
              <path d="M4 90C32 102 64 88 85 64C116 29 70 13 61 42C49 81 121 84 174 42C115 78 55 76 64 42C71 19 110 30 83 62C61 88 31 99 4 90Z" />
              <path d="M130 30Q151 41 175 41Q152 57 143 81Q146 64 165 45Q143 42 130 30Z" />
            </svg>
          </button>
        ))}
      </div>
      <nav
        aria-label="Experiences"
        data-preview={process.env.NODE_ENV === 'development'}
      >
        {order.map((id, n) => (
          <button
            key={id}
            aria-current={i === id}
            onClick={() => {
              select({ jump: n })
            }}
          >
            <span className={s.label}>
              <motion.span
                className={s.indexText}
                initial={reduced ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  delay: reduced ? 0 : 0.18 + n * 0.058,
                  duration: reduced ? 0 : 0.52,
                }}
              >
                {worlds[id].title}
              </motion.span>
              {i === id && (
                <motion.span
                  aria-hidden="true"
                  className={s.underline}
                  layoutId="postcard-index-underline"
                  transition={{
                    duration: reduced ? 0 : 0.72,
                    ease: [0.22, 0.74, 0.22, 1],
                  }}
                />
              )}
            </span>
          </button>
        ))}
      </nav>
      <dialog
        ref={dialog}
        className={s.panel}
        aria-label={world.title}
        onClick={(e) => {
          if (e.target === e.currentTarget) dialog.current?.close()
        }}
      >
        <div>
          <button
            aria-label="Close"
            className={s.close}
            onClick={() => dialog.current?.close()}
          >
            <X />
          </button>
          <small>{world.title}</small>
          {stop >= 0 && (
            <>
              <h3>{stops[stop].title}</h3>
              <Image unoptimized src={photos[stop]} alt="" />
              <p>{stops[stop].detail}</p>
              {stops[stop].highlights.map((h) => (
                <p key={h}>✧ {h}</p>
              ))}
            </>
          )}
          <h3>Explore destinations</h3>
          {countryGuides[world.id].map((g) => {
            const name =
              destinationMetadata.find((d) => d.id === g.id)?.name ?? g.id
            return (
              <details name="countries" key={world.id + g.id}>
                <summary>
                  {name} · {g.where}
                </summary>
                <p>{g.experience}</p>
                <p>{g.why}</p>
                <p>
                  <strong>Insider tip</strong> · {g.tip}
                </p>
                <Link prefetch={false} href={'/destinations?country=' + g.id}>
                  Explore {name} →
                </Link>
                　
                <a href={g.source.url} target="_blank" rel="noreferrer">
                  Source ↗
                </a>
              </details>
            )
          })}
        </div>
      </dialog>
    </main>
    </>
  )
}
