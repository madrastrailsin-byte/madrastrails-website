'use client'

import { useEffect, useLayoutEffect, useRef } from 'react'
import { usePathname } from 'next/navigation'

// Next keeps the current scroll offset when the next page is already in view, so
// a visitor could open a page half-way down. Every newly opened page starts at
// the top. Back/forward and #anchor links keep their own position, and the
// "return to where I was" handlers run after this, so they still apply.
export default function ScrollToTop() {
  const pathname = usePathname()
  const previous = useRef(pathname)
  const traversing = useRef(false)

  useEffect(() => {
    const onHistory = () => { traversing.current = true }
    const onClick = () => { traversing.current = false }
    window.addEventListener('popstate', onHistory)
    document.addEventListener('click', onClick, true)
    return () => {
      window.removeEventListener('popstate', onHistory)
      document.removeEventListener('click', onClick, true)
    }
  }, [])

  useLayoutEffect(() => {
    if (previous.current === pathname) return
    previous.current = pathname

    const restoring = traversing.current
    traversing.current = false
    if (restoring || window.location.hash || pathname.startsWith('/team')) return

    window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
  }, [pathname])

  return null
}
