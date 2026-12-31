export const GA_ID = 'G-WWXS4C9L5Q'

export const disableAnalyticsKey = `ga-disable-${GA_ID}` as const

type AnalyticsHost = Window & {
  [disableAnalyticsKey]?: boolean
  dataLayer?: unknown[]
  gtag?: (...args: unknown[]) => void
}

const ALLOWED_ANALYTICS_PARAMS = [
  'country',
  'journey',
  'style',
  'experience',
  'service',
  'quarter',
  'tool',
] as const

export function analyticsHost(): AnalyticsHost {
  return window
}

export function productionAnalytics() {
  return (
    typeof window !== 'undefined' &&
    process.env.NEXT_PUBLIC_CANDY_ANALYTICS === 'enabled' &&
    ['www.madrastrails.in', 'madrastrails.in'].includes(window.location.hostname) &&
    !window.location.pathname.startsWith('/candy-preview')
  )
}

export function safeLocation() {
  const url = new URL(window.location.href)
  const clean = new URLSearchParams()
  for (const key of ALLOWED_ANALYTICS_PARAMS) {
    const value = url.searchParams.get(key)
    if (value && /^[a-zA-Z0-9_-]{1,64}$/.test(value)) {
      clean.set(key, value)
    }
  }
  const query = clean.toString()
  return `${url.origin}${url.pathname}${query ? `?${query}` : ''}`
}

type CandyEvent =
  | 'journey_view'
  | 'journey_search'
  | 'journey_plan_click'
  | 'experience_select'
  | 'experience_plan_click'
  | 'holiday_select'
  | 'season_select'
  | 'service_cta_click'
  | 'whatsapp_handoff'
  | 'callback_success'
  | 'contact_click'

export function trackCandy(event: CandyEvent, selection?: string) {
  if (typeof window === 'undefined') return

  try {
    if (localStorage.getItem('mt:analytics-consent') !== 'granted') return

    const safe =
      selection && /^[a-zA-Z0-9_-]{1,64}$/.test(selection)
        ? selection
        : undefined

    const params = {
      page_location: safeLocation(),
      ...(safe ? { selection: safe } : {}),
    }

    if (!productionAnalytics()) {
      console.info('[MadrasTrails Analytics — local test]', `mt_${event}`, params)
      return
    }

    const host = analyticsHost()
    host.gtag?.('event', `mt_${event}`, params)

    // Standard GA4 recommended key event for genuine lead enquiries (zero PII).
    if (event === 'callback_success' || event === 'whatsapp_handoff') {
      host.gtag?.('event', 'generate_lead', {
        lead_source: event === 'callback_success' ? 'callback_form' : 'whatsapp_brief',
        currency: 'INR',
        page_location: params.page_location,
      })
    }
  } catch {}
}
