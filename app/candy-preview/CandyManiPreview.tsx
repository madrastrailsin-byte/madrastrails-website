'use client'

// CANDY MANI EXPLICIT DOCK V5
import { useManiInteractions } from './useManiInteractions'
import CandyManiHeadMeasure from './CandyManiHeadMeasure'

import { Suspense, useEffect, useLayoutEffect, useState } from 'react'
import { useHydrated } from '@/components/useHydrated'
import { createPortal } from 'react-dom'
import dynamic from 'next/dynamic'
import { usePathname, useSearchParams } from 'next/navigation'

const ManiCanvas = dynamic(
  () => import('./ManiVisualMaster').then(m => m.ManiCanvas),
  { ssr: false }
)

function Preview() {
  const pathname = usePathname()
  const params = useSearchParams()
  const hydrated = useHydrated()
  const [requested, setRequested] = useState(
    () => typeof document !== 'undefined' && document.documentElement.dataset.candyManiRequested === 'true'
  )

  // Defer mounting the heavy 3D mascot (~13.4 MB WebGL textures/animations) until requested.
  // ManiTravelCompanion sets dataset.candyManiRequested='true' before dispatching launch-v5,
  // and useManiInteractions auto-launches on mount when that flag is present.
  useEffect(() => {
    const onLaunch = () => setRequested(true)
    window.addEventListener('candy-mani:launch-v5', onLaunch)
    return () => window.removeEventListener('candy-mani:launch-v5', onLaunch)
  }, [])

  return hydrated && requested && (pathname === '/' || pathname === '/candy-preview') && params.get('mani') !== '0'
    ? <ManiStage /> : null
}

function ManiStage() {
  const [target] = useState(() => {
    const host = document.createElement('div')
    host.id = 'candy-mani-isolated'
    host.setAttribute('aria-hidden','true')
    host.dataset.maniPhase='hidden'

    const styles = {
      position: 'fixed',
      top: 'auto',
      left: 'auto',
      right: '12px',
      bottom: '72px',
      width: 'clamp(150px, 16vw, 210px)',
      height: 'clamp(170px, 19vw, 230px)',
      'min-height': '0',
      'min-width': '0',
      display: 'block',
      visibility: 'hidden',
      opacity: '0',
      overflow: 'hidden',
      'z-index': '40',
      'pointer-events': 'none',
      background: 'transparent',
      transform: 'none',
      margin: '0',
      padding: '0'
    }

    Object.entries(styles).forEach(([key, value]) => {
      host.style.setProperty(key, value, 'important')
    })

    return host.attachShadow({ mode: 'open' })
  })

  useLayoutEffect(() => {
    const host = target.host
    document.body.appendChild(host)
    return () => host.remove()
  }, [target])

  const motion = useManiInteractions(target)

  return createPortal(
    <>
      <style>{`
        .mani-stage {
          position: relative;
          width: 100%;
          height: 100%;
          overflow: hidden;
        }

        .mani-stage div {
          min-height: 0 !important;
          min-width: 0 !important;
          max-height: 100% !important;
          max-width: 100% !important;
        }

        .mani-grab {
          position: absolute;
          inset: 6% 22% 18%;
          z-index: 2;
          pointer-events: auto;
          touch-action: none;
          cursor: grab;
          border: 0;
          padding: 0;
          background: transparent;
          appearance: none;
          user-select: none;
        }

        .mani-grab:focus-visible {
          outline: 2px solid #FFD744;
          border-radius: 20px;
        }

        canvas {
          display: block !important;
          width: 100% !important;
          height: 100% !important;
        }
      `}</style>

      <div className="mani-stage">
        <ManiCanvas {...motion}><CandyManiHeadMeasure /></ManiCanvas>
          <button
            type="button"
            className="mani-grab"
            aria-label="Drag Mani or tap to greet"
            title="Drag me back into my little home!"
          />
      </div>
    </>,
    target
  )
}

export default function CandyManiPreview() {
  return <Suspense fallback={null}><Preview /></Suspense>
}
