'use client'

// CANDY HOMEPAGE PRIVACY V1
import { useHydrated } from '@/components/useHydrated'
import CandyPrivacyPlacement from './CandyPrivacyPlacement'
import { Suspense, useEffect, useState, useRef } from 'react'
import { usePathname, useSearchParams } from 'next/navigation'
import {
  GA_ID,
  analyticsHost,
  disableAnalyticsKey,
  productionAnalytics,
  safeLocation,
  trackCandy,
} from './CandyAnalytics'

type Consent = 'granted' | 'denied' | ''

const key = 'mt:analytics-consent'

const denied = {
  analytics_storage: 'denied',
  ad_storage: 'denied',
  ad_user_data: 'denied',
  ad_personalization: 'denied',
}

function savedConsent(): Consent {
  try {
    const value = localStorage.getItem(key)
    if (value === 'granted' || value === 'denied') return value
  } catch { /* Storage can be disabled. Default to no analytics. */ }
  return ''
}

function clearAnalyticsCookies() {
  for (const cookie of document.cookie.split(';')) {
    const name = cookie.split('=')[0].trim()
    if (/^_ga($|_)/.test(name)) {
      document.cookie = name + '=; Max-Age=0; path=/'
      document.cookie = name + '=; Max-Age=0; path=/; domain=.madrastrails.in'
    }
  }
}

export default function CandyAnalyticsProvider() {
  return useHydrated() ? (
    <Suspense fallback={null}>
      <PrivacyChoices />
    </Suspense>
  ) : null
}

function PrivacyChoices() {
  const pathname = usePathname()
  const searchKey = useSearchParams().toString()
  const [consent, setConsent] = useState<Consent>(savedConsent)
  const [open, setOpen] = useState(!consent)
  const lastLocation = useRef('')
  const initialized = useRef(false)

  useEffect(() => {
    function handleContactClick(event: MouseEvent) {
      if (consent !== 'granted' || !(event.target instanceof Element)) return
      const link = event.target.closest<HTMLAnchorElement>('a[href]')
      if (!link) return
      const href = link.getAttribute('href') || ''
      if (href.startsWith('tel:')) trackCandy('contact_click', 'phone')
      else if (href.startsWith('mailto:')) trackCandy('contact_click', 'email')
      else if (/^https?:\/\/wa\.me\//i.test(href)) trackCandy('contact_click', 'whatsapp')
    }
    document.addEventListener('click', handleContactClick, true)
    return () => document.removeEventListener('click', handleContactClick, true)
  }, [consent])

  useEffect(() => {
    if (consent !== 'granted') return

    const currentLocation = safeLocation()

    if (!productionAnalytics()) {
      if (lastLocation.current !== currentLocation) {
        console.info('[MadrasTrails Analytics — local test]', 'page_view', currentLocation)
        lastLocation.current = currentLocation
      }
      return
    }

    const host = analyticsHost()

    if (!initialized.current) {
      host.dataLayer = host.dataLayer || []
      host.gtag = (...args) => {
        host.dataLayer!.push(args)
      }

      host.gtag('consent', 'default', denied)
      host.gtag('consent', 'update', {
        ...denied,
        analytics_storage: 'granted',
      })

      host.gtag('js', new Date())
      host.gtag('config', GA_ID, {
        send_page_view: false,
        allow_google_signals: false,
        allow_ad_personalization_signals: false,
        page_location: currentLocation,
        page_referrer: '',
      })

      const script = document.createElement('script')
      script.async = true
      script.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_ID
      document.head.appendChild(script)
      initialized.current = true
    }

    if (lastLocation.current !== currentLocation) {
      let referrer = ''
      try {
        referrer = lastLocation.current
          ? lastLocation.current
          : document.referrer
            ? new URL(document.referrer).origin
            : ''
      } catch {}

      host.gtag?.('set', {
        page_location: currentLocation,
        page_referrer: referrer,
      })

      host.gtag?.('event', 'page_view', {
        page_location: currentLocation,
        page_referrer: referrer,
        page_title: document.title,
      })

      lastLocation.current = currentLocation
    }
  }, [consent, pathname, searchKey])

  function choose(value: Consent) {
    try {
      localStorage.setItem(key, value)
    } catch {
      // Declining must also work in browsers that block storage.
      if (value === 'granted') {
        setConsent('denied')
        setOpen(false)
        return
      }
    }

    if (value === 'denied') {
      const host = analyticsHost()
      host[disableAnalyticsKey] = true
      clearAnalyticsCookies()
      setConsent(value)
      setOpen(false)
      if (initialized.current) window.location.reload()
      return
    }

    const host = analyticsHost()
    host[disableAnalyticsKey] = false
    setConsent(value)
    setOpen(false)
  }

  return (
    <aside
      style={{
        position: 'fixed',
        bottom: 14,
        left: 14,
        zIndex: 1000,
        maxWidth: 'calc(100vw - 28px)',
        fontFamily: 'system-ui,sans-serif',
      }}
      aria-label="Analytics privacy choices"
    >
      {open ? (
        <div
          style={{
            background: '#fffdf8',
            color: '#173f37',
            border: '1px solid #173f37',
            borderRadius: 12,
            padding: 16,
            width: 310,
            maxWidth: '100%',
            boxShadow: '0 4px 22px #0002',
          }}
        >
          <strong>YOUR PRIVACY. YOUR CHOICE.</strong>
          <p style={{ fontSize: 13, lineHeight: 1.5, margin: '10px 0' }}>
            Optional analytics help us improve your travel experience.
            You can accept or decline and change your preference anytime.
          </p>
          <div style={{ display: 'flex', gap: 8 }}>
            {(['granted', 'denied'] as const).map(value => (
              <button
                key={value}
                type="button"
                onClick={() => choose(value)}
                style={{
                  flex: 1,
                  padding: 10,
                  border: '1px solid #173f37',
                  borderRadius: 6,
                  background: '#fffdf8',
                  color: '#173f37',
                  cursor: 'pointer',
                }}
              >
                {value === 'granted' ? 'Accept analytics' : 'Decline'}
              </button>
            ))}
          </div>
        </div>
      ) : (
        <CandyPrivacyPlacement>
          <button
            type="button"
            onClick={() => setOpen(true)}
            style={{
              padding: '6px 10px',
              fontSize: 11,
              border: '1px solid #173f37',
              borderRadius: 5,
              background: '#fffdf8',
              color: '#173f37',
              cursor: 'pointer',
            }}
          >
            Privacy choices
          </button>
        </CandyPrivacyPlacement>
      )}
    </aside>
  )
}
