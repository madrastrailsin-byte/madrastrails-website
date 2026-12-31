export const GA_ID='G-WWXS4C9L5Q'

export const disableAnalyticsKey = `ga-disable-${GA_ID}` as const

type AnalyticsHost=Window & {
  [disableAnalyticsKey]?: boolean
  dataLayer?: unknown[]
  gtag?: (...args:unknown[])=>void
}

export function analyticsHost(): AnalyticsHost {
  return window
}

export function productionAnalytics(){
  return typeof window!=='undefined' &&
    process.env.NEXT_PUBLIC_CANDY_ANALYTICS==='enabled' &&
    ['www.madrastrails.in','madrastrails.in'].includes(window.location.hostname) &&
    !window.location.pathname.startsWith('/candy-preview')
}

export function safeLocation(){
  return window.location.origin+window.location.pathname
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

export function trackCandy(event:CandyEvent,selection?:string){
  if(typeof window==='undefined')return

  try{
    if(localStorage.getItem('mt:analytics-consent')!=='granted')return

    const safe=selection&&/^[a-zA-Z0-9_-]{1,64}$/.test(selection)
      ?selection:undefined

    const params={
      page_location:safeLocation(),
      ...(safe?{selection:safe}:{})
    }

    if(!productionAnalytics()){
      console.info('[MadrasTrails Analytics — local test]',`mt_${event}`,params)
      return
    }

    analyticsHost().gtag?.('event',`mt_${event}`,params)
  }catch{}
}
