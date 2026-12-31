"use client"

import {useCallback,useEffect,useRef,useState} from 'react'
import {createPortal} from 'react-dom'
import {usePathname} from 'next/navigation'
import CandyDestinationLoading from './CandyDestinationLoading'

const isDestination=(path:string|null)=>Boolean(path && /^\/(?:candy-preview\/)?destinations\/?$/.test(path))
const WATCHDOG=30000
const READY_EVENT='candy:destination-ready'
type Entry={started:number;arrived:boolean;ready:boolean}

export default function CandyDestinationTransition(){
  const pathname=usePathname()
  const previous=useRef(pathname)
  const pending=useRef<Entry|null>(null)
  const timer=useRef<number|null>(null)
  const [visible,setVisible]=useState(false)
  const clearTimer=useCallback(()=>{if(timer.current!==null){window.clearTimeout(timer.current);timer.current=null}},[])
  const finish=useCallback(()=>{
    clearTimer();pending.current=null;setVisible(false)
    delete document.documentElement.dataset.candyDestinationTransition
  },[clearTimer])
  const schedule=useCallback(()=>{
    clearTimer()
    const p=pending.current;if(!p)return
    if(p.arrived&&p.ready){finish();return}
    const remaining=WATCHDOG-(performance.now()-p.started)
    timer.current=window.setTimeout(finish,Math.max(0,remaining))
  },[clearTimer,finish])
  const begin=useCallback((arrived:boolean)=>{
    if(!pending.current){
      pending.current={started:performance.now(),arrived,ready:false}
      document.documentElement.dataset.candyDestinationTransition='true'
      setVisible(true)
    }else if(arrived)pending.current.arrived=true
    schedule()
  },[schedule])
  useEffect(()=>{
    function click(e:MouseEvent){
      if(e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||e.defaultPrevented)return
      const target=e.target instanceof Element?e.target.closest('a[href]'):null
      if(!(target instanceof HTMLAnchorElement)||target.hasAttribute('download')||(target.target&&target.target!=='_self'))return
      const url=new URL(target.href,window.location.href)
      if(url.origin!==window.location.origin||!isDestination(url.pathname)||isDestination(window.location.pathname))return
      begin(false)
    }
    function ready(){if(pending.current){pending.current.ready=true;schedule()}}
    function pop(){if(isDestination(window.location.pathname)&&!isDestination(previous.current))begin(true)}
    document.addEventListener('click',click,true)
    window.addEventListener(READY_EVENT,ready)
    window.addEventListener('popstate',pop)
    return()=>{
      document.removeEventListener('click',click,true)
      window.removeEventListener(READY_EVENT,ready)
      window.removeEventListener('popstate',pop)
      clearTimer();pending.current=null
      delete document.documentElement.dataset.candyDestinationTransition
    }
  },[begin,clearTimer,schedule])
  useEffect(()=>{
    const before=previous.current;previous.current=pathname
    if(isDestination(pathname)){
      if(pending.current||(before!==null&&!isDestination(before)))begin(true)
    }else if(before!==pathname&&pending.current)finish()
  },[pathname,begin,finish])
  return visible&&typeof document!=='undefined'?createPortal(<CandyDestinationLoading layer="transition"/>,document.body):null
}
