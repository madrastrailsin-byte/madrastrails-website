
'use client'

import { isCandyPath as allowed } from '@/lib/candyRoutes'
import {trackCandy} from './CandyAnalytics'
import {Suspense,useEffect} from 'react'
import {usePathname,useRouter,useSearchParams} from 'next/navigation'

type Entry={from:string;to:string;y:number}
const stackKey='mt:candy:return-stack:v3'
const restoreKey='mt:candy:return-position:v3'

function routeKey(url:URL){
  return url.pathname.endsWith('/travel-desk')
    ?url.pathname+url.search
    :url.pathname
}

function ReturnNavigation(){
  const pathname=usePathname()
  const search=useSearchParams().toString()
  const router=useRouter()

  useEffect(()=>{
    function handle(e:MouseEvent){
      if(e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return
      if(!(e.target instanceof Element))return

      const link=e.target.closest<HTMLAnchorElement>('a[href]')
      if(!link||link.target==='_blank'||link.hasAttribute('download'))return

      const target=new URL(link.href,window.location.href)
      if(target.origin!==window.location.origin||!allowed(target.pathname))return

      try{
        const current=new URL(window.location.href)
        const stored=JSON.parse(sessionStorage.getItem(stackKey)||'[]')
        const stack:Entry[]=Array.isArray(stored)?stored:[]

        if(link.dataset.candyReturn==='true'){
          let index=stack.length-1

          while(index>=0&&stack[index].to!==routeKey(current))index--

          if(index<0)return

          const entry=stack[index]
          const origin=new URL(entry.from,window.location.origin)

          if(origin.origin!==window.location.origin||!allowed(origin.pathname))return

          sessionStorage.setItem(restoreKey,JSON.stringify(entry))
          sessionStorage.setItem(stackKey,JSON.stringify(stack.slice(0,index)))

          e.preventDefault()
          e.stopPropagation()
          router.push(entry.from,{scroll:false})
          return
        }


        if(target.pathname.endsWith('/seasons')){
          trackCandy('season_select',target.searchParams.get('quarter')||undefined)
        }

        if(target.pathname.endsWith('/plan')){
          const journey=target.searchParams.get('journey')
          const experience=target.searchParams.get('experience')
          const holiday=target.searchParams.get('holiday')

          if(journey)trackCandy('journey_plan_click',journey)
          if(experience)trackCandy('experience_plan_click',experience)
          if(holiday)trackCandy('holiday_select',holiday)
        }

        if(current.pathname.endsWith('/services')||link.closest('dialog')){
          trackCandy('service_cta_click')
        }

        if(routeKey(target)===routeKey(current))return


        const gallery=document.querySelector<HTMLElement>(
          '[data-candy-journey-active]'
        )

        if(gallery){
          const quarter=gallery.dataset.candyJourneyQuarter

          if(quarter){
            current.searchParams.set('seasonTicker',quarter)

            if(gallery.dataset.candyJourneySeasonOnly==='1'){
              current.searchParams.set('quarter',quarter)
            }else{
              current.searchParams.delete('quarter')
            }
          }

          const active=gallery.dataset.candyJourneyActive
          const filter=gallery.dataset.candyJourneyFilter

          if(active)current.searchParams.set('journey',active)
          else current.searchParams.delete('journey')

          if(filter)current.searchParams.set('routeFilter',filter)
          else current.searchParams.delete('routeFilter')
        }

        const experience=document.querySelector<HTMLElement>('[data-candy-experience]')

        if(experience){
          const preference=experience.dataset.candyExperience
          if(preference)current.searchParams.set('experience',preference)
          else current.searchParams.delete('experience')
          current.searchParams.set('openExperience',experience.dataset.candyExperienceOpen||'0')
        }

        stack.push({
          from:current.pathname+current.search+current.hash,
          to:routeKey(target),
          y:window.scrollY
        })

        sessionStorage.setItem(stackKey,JSON.stringify(stack.slice(-30)))

      }catch{}
    }

    document.addEventListener('click',handle,true)
    return ()=>document.removeEventListener('click',handle,true)
  },[router])

  useEffect(()=>{
    let entry:Entry

    try{
      const raw=sessionStorage.getItem(restoreKey)
      if(!raw)return
      entry=JSON.parse(raw)

      const origin=new URL(entry.from,window.location.origin)

      if(origin.pathname!==pathname)return
      if(origin.searchParams.toString()!==search)return

      sessionStorage.removeItem(restoreKey)
    }catch{return}

    let cancelled=false

    const restore=()=>{
      if(!cancelled){
        window.scrollTo({top:Math.max(0,entry.y),behavior:'instant'})
      }
    }

    const cancel=()=>{cancelled=true}
    const timers=[0,80,200,450,800].map(ms=>window.setTimeout(restore,ms))

    window.addEventListener('wheel',cancel,{passive:true})
    window.addEventListener('touchstart',cancel,{passive:true})
    window.addEventListener('pointerdown',cancel,{passive:true})
    window.addEventListener('keydown',cancel)

    return ()=>{
      cancelled=true
      timers.forEach(window.clearTimeout)
      window.removeEventListener('wheel',cancel)
      window.removeEventListener('touchstart',cancel)
      window.removeEventListener('pointerdown',cancel)
      window.removeEventListener('keydown',cancel)
    }
  },[pathname,search])

  return null
}

export default function CandyReturnNavigation(){
  return <Suspense fallback={null}><ReturnNavigation/></Suspense>
}
