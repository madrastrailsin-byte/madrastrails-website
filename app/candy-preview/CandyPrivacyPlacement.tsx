'use client'
// CANDY PRIVACY HYDRATION V2 — each control is rendered in its own React tree.
import {useEffect,useRef,useSyncExternalStore} from 'react'
import type {ReactNode} from 'react'

// Only effects change this client-side registry. SSR and initial hydration
// always see the same false snapshot, including when a route streams in late.
let source: HTMLDivElement | null = null
let footerCount = 0
const listeners = new Set<() => void>()
function notify(){listeners.forEach(listener=>listener())}
function subscribe(listener:()=>void){listeners.add(listener);return ()=>{listeners.delete(listener)}}
function serverSnapshot(){return false}
function sourceReady(){return source!==null}
function footerReady(){return footerCount>0}

export default function CandyPrivacyPlacement({children}:{children:ReactNode}) {
  const ref=useRef<HTMLDivElement>(null)
  const hasFooter=useSyncExternalStore(subscribe,footerReady,serverSnapshot)
  useEffect(()=>{
    const element=ref.current
    if(!element)return
    source=element;notify()
    return ()=>{if(source===element){source=null;notify()}}
  },[])
  // Keep the original button and its actual consent event handler mounted.
  // Only hide it when the independently hydrated footer control is present.
  return <div ref={ref} data-candy-privacy-placement="true" hidden={hasFooter}
    style={{display:hasFooter?'none':'block',position:'static',textAlign:'center',padding:'8px 12px'}}>
    <style>{`[data-candy-privacy-placement] button{position:static!important;inset:auto!important;z-index:auto!important;transform:none!important;margin:0!important;box-shadow:none!important;min-height:32px;cursor:pointer}`}</style>
    {children}
  </div>
}

export function CandyPrivacyFooterControl(){
  const ready=useSyncExternalStore(subscribe,sourceReady,serverSnapshot)
  useEffect(()=>{
    footerCount++;notify()
    return ()=>{footerCount=Math.max(0,footerCount-1);notify()}
  },[])
  function openChoices(){
    // Invoke the existing provider's button; no second consent state,
    // no duplicated cookie handling, no portal into unhydrated markup.
    const button=source?.querySelector<HTMLButtonElement>('button')
    if(button?.isConnected&&!button.disabled)button.click()
  }
  return <span id="candy-privacy-slot" style={{display:'inline-flex',alignItems:'center'}}>
    <button type="button" disabled={!ready} onClick={openChoices}
      style={{font:'inherit',color:'inherit',background:'none',border:0,padding:'4px 0',cursor:ready?'pointer':'default',textDecoration:'underline',textUnderlineOffset:'3px'}}>
      Privacy choices
    </button>
  </span>
}
