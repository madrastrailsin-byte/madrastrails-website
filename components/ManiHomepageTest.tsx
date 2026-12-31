'use client'

import { useCallback, useSyncExternalStore, useState } from 'react'
import { usePathname } from 'next/navigation'
import dynamic from 'next/dynamic'

const ManiScene = dynamic(() => import('./ManiHomepageScene'), { ssr: false })

// Module state survives client-side navigation but resets on a full reload.
let dockedUntilReload = false

const mediaQuery = '(min-width: 1021px) and (prefers-reduced-motion: no-preference)'
function subscribe(update: () => void) {
  const media = window.matchMedia(mediaQuery)
  media.addEventListener('change', update)
  window.addEventListener('popstate', update)
  return () => {
    media.removeEventListener('change', update)
    window.removeEventListener('popstate', update)
  }
}
function eligible() {
  return window.matchMedia(mediaQuery).matches && new URLSearchParams(window.location.search).get('mani') !== '0'
}

export default function ManiHomepageTest() {
  return usePathname() === '/' ? <HomepageActor /> : null
}

function HomepageActor() {
  const enabled = useSyncExternalStore(subscribe, eligible, () => false)
  const [finished, setFinished] = useState(() => dockedUntilReload)
  const dock = useCallback(() => { dockedUntilReload = true }, [])
  const finish = useCallback(() => { dockedUntilReload = true; setFinished(true) }, [])
  if (!enabled || finished) return null
  return <div data-mani-overlay style={{ position: 'fixed', inset: 0,
    overflow: 'hidden', pointerEvents: 'none', zIndex: 60 }}>
    <ManiScene onFinish={finish} onDock={dock} />
  </div>
}
