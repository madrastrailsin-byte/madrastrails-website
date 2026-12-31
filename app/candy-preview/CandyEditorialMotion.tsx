'use client'
import { useEffect } from 'react'
export default function CandyEditorialMotion(){
  useEffect(()=>{
    if(window.matchMedia('(prefers-reduced-motion: reduce)').matches)return
    const nodes=Array.from(document.querySelectorAll<HTMLElement>('[data-candy-editorial] > section'))
    if(!('IntersectionObserver' in window)){nodes.forEach(n=>n.dataset.candyMotionIn='true');return}
    const observer=new IntersectionObserver(entries=>{for(const entry of entries){if(entry.isIntersecting){(entry.target as HTMLElement).dataset.candyMotionIn='true';observer.unobserve(entry.target)}}},{threshold:0.12})
    nodes.forEach(n=>observer.observe(n))
    return ()=>observer.disconnect()
  },[])
  return null
}
