
'use client'

import {
  useEffect,
  useRef,
  useState,
  useId,
  type ReactNode
} from 'react'

import Link from 'next/link'
import s from './MadrasHQ.module.css'



export function EditionMotion({
  children
}: {
  children: ReactNode
}) {
  const root = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const element = root.current
    if (!element) return

    if (
      window.matchMedia(
        '(prefers-reduced-motion: reduce)'
      ).matches
    ) return

    let frame = 0
    let observer: IntersectionObserver | undefined

    function enter() {
      frame = requestAnimationFrame(() => {
        element?.setAttribute('data-entered', 'true')
      })
    }

    if ('IntersectionObserver' in window) {
      observer = new IntersectionObserver(entries => {
        if (entries.some(entry => entry.isIntersecting)) {
          enter()
          observer?.disconnect()
        }
      }, { threshold: .1 })

      observer.observe(element)
    } else {
      enter()
    }

    return () => {
      observer?.disconnect()
      cancelAnimationFrame(frame)
    }
  }, [])

  return (
    <div ref={root} className={s.edition}>
      {children}
    </div>
  )
}

const details = {
  personal: {
    trigger: 'YOUR VIBE?',
    title: 'BEACH-AH? SNOW-AH?',
    copy: "Family holiday, adventure or a relaxing escape? Tell us your vibe. We'll design the trip around it.",
    action: 'PLAN MY TRIP',
    href: '/plan'
  },
  sorted: {
    trigger: "PICK ONE",
    title: 'ORU TEAM. ELLAME.',
    copy: 'Flights, accommodation, visas, sightseeing and transfers — coordinated around your itinerary.',
    action: 'EXPLORE SERVICES',
    href: '/services'
  },
  clear: {
    trigger: 'ASK US',
    title: 'ENNA INCLUDED?',
    copy: 'Understand the itinerary, inclusions, exclusions and estimated costs before making your booking decision.',
    action: 'TALK TO OUR TEAM',
    href: '/contact'
  }
} as const


const playbook = {
  personal: {
    title: "WHO'S COMING?",
    choices: [
      {
        label: 'Family',
        copy: 'Kids-ku fun. Periyavangalukku comfort. A holiday designed for everyone.',
        action: 'PLAN FAMILY TRIP',
        href: '/plan?holiday=family'
      },
      {
        label: 'Couples',
        copy: 'Rendu perum. Oru destination. Plenty of time to explore together.',
        action: 'PLAN COUPLES TRIP',
        href: '/plan?holiday=couples'
      },
      {
        label: 'Friends',
        copy: 'Gang ready-ah? Activities, adventure and shared experiences.',
        action: 'PLAN GROUP TRIP',
        href: '/plan?holiday=friends'
      }
    ]
  },
  sorted: {
    title: 'ENNA VENNUM?',
    choices: [
      {
        label: 'Flights',
        copy: "Window seat dreams start here. Let's find flights that suit your journey.",
        action: 'EXPLORE FLIGHTS',
        href: '/services?service=flights'
      },
      {
        label: 'Stays',
        copy: 'Budget stay-ah? Luxury-ah? Accommodation suited to your preferences.',
        action: 'EXPLORE STAYS',
        href: '/services?service=stays'
      },
      {
        label: 'Visas',
        copy: 'Paperwork pathi confusion-ah? Get guidance on your travel documents.',
        action: 'VISA GUIDANCE',
        href: '/travel-desk'
      }
    ]
  },
  clear: {
    title: 'ENNA DOUBT?',
    choices: [
      {
        label: 'Budget',
        copy: 'Budget-la enna varum? Understand the estimated costs before booking.',
        action: 'TALK TO US',
        href: '/contact'
      },
      {
        label: 'Inclusions',
        copy: "Included-ah? Extra-va? Know what's covered in your package.",
        action: 'TALK TO US',
        href: '/contact'
      },
      {
        label: 'Itinerary',
        copy: 'Enga porom? Enna panrom? Understand your day-by-day travel plan.',
        action: 'TALK TO US',
        href: '/contact'
      }
    ]
  }
} as const

export function EditionInteractiveTile({
  variant,
  label,
  className,
  children
}: {
  variant: keyof typeof details
  label: string
  className: string
  children: ReactNode
}) {

  const [open, setOpen] = useState(false)
  const id = useId()
  const toggle = useRef<HTMLButtonElement>(null)
  const item = details[variant]
  const [selection, setSelection] = useState(0)
  const feature = playbook[variant]
  const choice = feature.choices[selection]


  return (
    <article
      className={`${s.editionTile} ${className}`}
      data-open={open ? 'true' : 'false'}
      onKeyDown={event => {
        if (event.key === 'Escape' && open) {
          setOpen(false)
          toggle.current?.focus()
        }
      }}
    >

      <div className={s.editionTileHeader}>
        <span className={s.editionLabel}>{label}</span>

        <button
          ref={toggle}
          type="button"
          className={s.editionToggle}
          aria-expanded={open}
          aria-controls={id}
          onClick={() => setOpen(value => !value)}
        >
          {open ? 'BACK' : item.trigger}

          <span aria-hidden="true">
            {open ? '−' : '+'}
          </span>
        </button>
      </div>



      {children}

      <div
        id={id}
        className={s.editionTileDetail}
        hidden={!open}
      >
        <h3>{feature.title}</h3>

        <div
          className={s.playbookChoices}
          role="group"
          aria-label={feature.title}
        >
          {feature.choices.map((option, index) => (
            <button
              key={option.label}
              type="button"
              className={s.playbookChoice}
              aria-pressed={selection === index}
              onClick={() => setSelection(index)}
            >
              {option.label}
            </button>
          ))}
        </div>

        <div
          className={s.playbookResponse}
          aria-live="polite"
        >
          <p key={choice.label}>
            {choice.copy}
          </p>
        </div>

        <Link
          key={choice.label}
          href={choice.href}
          className={s.editionDetailLink}
        >
          {choice.action}
        </Link>
      </div>

    </article>
  )
}
