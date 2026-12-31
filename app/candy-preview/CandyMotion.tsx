'use client'

import { useEffect } from 'react'
import s from './Candy.module.css'

export default function CandyMotion() {
  useEffect(() => {
    const root = document.querySelector('[data-candy-preview]')
    if (!root || !('IntersectionObserver' in window)) return

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const targets: HTMLElement[] = []

    Array.from(root.children).forEach(section => {
      if (!section.matches('section, footer')) return
      if (section.classList.contains(s.hero)) return

      Array.from(section.children).forEach(child => {
        if (!(child instanceof HTMLElement)) return
        if (child.getBoundingClientRect().top < window.innerHeight) return

        targets.push(child)
      })
    })

    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return
        entry.target.setAttribute('data-candy-arrival', 'true')
        observer.unobserve(entry.target)
      })
    }, {
      threshold: 0.05,
      rootMargin: '0px 0px -24px 0px'
    })

    targets.forEach(target => observer.observe(target))

    return () => {
      observer.disconnect()
      targets.forEach(target =>
        target.removeAttribute('data-candy-arrival')
      )
    }
  }, [])

  return null
}
