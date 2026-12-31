'use client'

import Image from 'next/image'
import { useState, useRef, useEffect } from 'react'
import s from './CrewCast.module.css'

type Person = {
  id: string
  name: string
  designation: string
  intro?: string
  bio: string
  responsibilities: readonly string[]
}


const characterCredits: Record<string, string[]> = {
  gideon: ['CREATE', 'DESIGN'],
  geetha: ['LEAD', 'GROW'],
  sree: ['LISTEN', 'CONNECT'],
  subi: ['PLAN', 'DELIVER']
}

const offScriptLines: Record<string, string> = {
  gideon: 'Template-ah? Adhu namma dictionary-la illa!',
  geetha: 'Idea mass-ah irukkattum. Budget-um mass-ah irukka koodadhu!',
  sree: 'Unga wishlist-ku inga word limit kedaiyadhu!',
  subi: 'Plot twist cinema-la irukkattum. Itinerary-la vendaam!'
}

const alternatePhotos: Record<string, string> = {}

export default function CrewCast({
  people
}: {
  people: readonly Person[]
}) {
  const [selected, setSelected] = useState(0)
  const [offScript, setOffScript] = useState(false)
  const [cutTo, setCutTo] = useState<string | null>(null)
  const cutTimers = useRef<number[]>([])
  const restoreFocus = useRef(false)
  const stage = useRef<HTMLDivElement>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  const person = people[selected]

  useEffect(() => {
    const element = stage.current
    if (!element) return

    if (!('IntersectionObserver' in window)) return

    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) {
        element.dataset.entered = 'true'
        observer.disconnect()
      }
    }, { threshold: .12 })

    observer.observe(element)
    return () => observer.disconnect()
  }, [])


  useEffect(() => {
    return () => {
      cutTimers.current.forEach(timer => window.clearTimeout(timer))
    }
  }, [])

  useEffect(() => {
    if (restoreFocus.current) {
      dialog.current
        ?.querySelector<HTMLButtonElement>(
          'button[aria-pressed="true"]'
        )
        ?.focus({ preventScroll: true })

      restoreFocus.current = false
    }
  }, [selected])

  function cancelCut() {
    cutTimers.current.forEach(timer => window.clearTimeout(timer))
    cutTimers.current = []
    restoreFocus.current = false
    setCutTo(null)
  }

  function switchProfile(index: number) {
    if (index === selected || cutTimers.current.length) return
    setOffScript(false)

    restoreFocus.current = true

    if (window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches) {
      setSelected(index)
      return
    }

    setCutTo(people[index].id)

    cutTimers.current = [
      window.setTimeout(() => {
        setSelected(index)
      }, 300),

      window.setTimeout(() => {
        setCutTo(null)
        cutTimers.current = []
      }, 650)
    ]
  }

  function openProfile(index: number) {
    setOffScript(false)
    setSelected(index)
    dialog.current?.showModal()
  }

  return (
    <div className={s.cast} ref={stage}>

      <header className={s.header}>
        <div>
          <span className={s.kicker}>BEHIND THE SCENES</span>
          <h2 className={s.title}>THE CAST.</h2>
        </div>
        <p>Engala pathi therinjukkalama?</p>
      </header>

      <div className={s.lineup}>
        {people.map((member, index) => (
          <article
            key={member.id}
            tabIndex={0}
            className={s.character}
            data-person={member.id}
            style={{ animationDelay: `${index * 100}ms` }}
            onPointerMove={event => {
              if (event.pointerType !== 'mouse') return

              const poster =
                event.currentTarget.querySelector<HTMLElement>(
                  `.${s.poster}`
                )

              if (!poster) return

              const rect = poster.getBoundingClientRect()

              const x = Math.max(0, Math.min(100,
                (event.clientX - rect.left) / rect.width * 100
              ))

              const y = Math.max(0, Math.min(100,
                (event.clientY - rect.top) / rect.height * 100
              ))

              poster.style.setProperty('--scene-x', `${x}%`)
              poster.style.setProperty('--scene-y', `${y}%`)
            }}
            onPointerLeave={event => {
              const poster =
                event.currentTarget.querySelector<HTMLElement>(
                  `.${s.poster}`
                )

              poster?.style.removeProperty('--scene-x')
              poster?.style.removeProperty('--scene-y')
            }}


          >
            <div className={s.poster}>
              <span className={s.scene} aria-hidden="true"/>
              <span className={s.scenePortal} aria-hidden="true"/>
              <span className={s.characterCredits} aria-hidden="true">
                {(characterCredits[member.id] || []).map(word => (
                  <span key={word}>{word}</span>
                ))}
              </span>

              <span className={s.sceneCaption} aria-hidden="true">
                {member.intro}
              </span>

              <span className={s.name}>{member.name}</span>
              <Image
                src={`/images/our-story/editorial/${member.id}-silhouette-cutout.webp`}
                alt=""
                fill
                unoptimized
                sizes="(max-width: 700px) 45vw, 25vw"
                className={s.portrait}
              />
            </div>
            <span className={s.designation}>
              {member.designation}
            </span>

          </article>
        ))}
      </div>

      <dialog
        ref={dialog}
        onClose={cancelCut}
        data-cutting={cutTo ? 'true' : 'false'}
        className={s.dialog}
        aria-labelledby="crew-character-title"
        data-person={person.id}
      >
        <button
          className={s.close}
          onClick={() => dialog.current?.close()}
        >
          CLOSE ×
        </button>

        <div
          className={s.filmCut}
          data-person={cutTo ?? person.id}
          aria-hidden="true"
        />

        <div className={s.characterStory} key={person.id}>

          <div className={s.storyArt}>
            <div className={s.popWords} aria-hidden="true">
              {(characterCredits[person.id] || []).map(word => (
                <span key={word}>{word}.</span>
              ))}
            </div>

            <div className={s.popSun} aria-hidden="true"/>

            <div className={s.popPhoto}>
              <Image
                src={alternatePhotos[person.id] ||
                  `/images/our-story/editorial/${person.id}-silhouette-cutout.webp`}
                alt={person.name}
                fill
                unoptimized
                sizes="(max-width: 900px) 90vw, 40vw"
                style={{
                  objectFit: alternatePhotos[person.id] ? 'cover' : 'contain'
                }}
              />
            </div>

            <div className={s.popName}>{person.name.toUpperCase()}</div>
          </div>

          <div className={s.storyCopy}>
            <h2 id="crew-character-title" className={s.accessibleName}>{person.name}</h2>
            <strong>{person.designation}</strong>
            <div className={s.scriptMoment}>
              <button
                type="button"
                className={s.offScript}
                aria-pressed={offScript}
                onClick={() => setOffScript(value => !value)}
              >
                {offScript ? 'BACK TO INTRO' : 'OFF SCRIPT +'}
              </button>
              <h3 key={String(offScript)} aria-live="polite">
                {offScript ? offScriptLines[person.id] : person.intro}
              </h3>
            </div>
            <p>{person.bio}</p>

            <span className={s.kicker}>WHAT I BRING TO THE TEAM</span>
            <ul>
              {person.responsibilities.map(item => (
                <li key={item}>{item}</li>
              ))}
            </ul>

            <div className={s.switcher}>
              {people.map((member, index) => (
                <button
                  key={member.id}
                  aria-pressed={selected === index}
                  onClick={() => switchProfile(index)}
                >
                  {member.name}
                </button>
              ))}
            </div>
          </div>
        </div>
      </dialog>
    </div>
  )
}
