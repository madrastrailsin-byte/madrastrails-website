'use client'
import {useEffect,useRef} from 'react'

export default function CandyVisualStandard(){
 const anchor=useRef<HTMLSpanElement>(null)
 useEffect(()=>{
   const main=anchor.current?.closest('main')
   if(!main)return
   const root=main
   const keys=['background-image','background-size','background-position',
     'background-repeat','background-blend-mode','background-attachment',
     'background-origin','background-clip']
   const saved=new Map<HTMLElement,string[][]>()
   let frame=0
   function restore(){
     saved.forEach((entries,el)=>entries.forEach(([key,value,priority])=>{
       if(value)el.style.setProperty(key,value,priority)
       else el.style.removeProperty(key)
     }))
     saved.clear()
   }
   function paint(){
     restore()
     if(root.matches('[data-candy-preview]') || root.matches('[data-candy-room="journeys"]'))return
     const surfaces=[root,...Array.from(root.querySelectorAll<HTMLElement>(
       ':scope > section, :scope > aside, :scope > div, :scope > div > section'
     ))]
     for(const el of surfaces){
       if(el.matches('form,dialog,footer,[data-mani-dock]')||el.closest('form,dialog,footer'))continue
       if(el.clientWidth<280||el.clientHeight<150)continue
       const cs=getComputedStyle(el)
       const image=cs.backgroundImage
       const color=cs.backgroundColor
       // Retain existing photos, custom doodles and graphic artwork.
       if(image.includes('url('))continue
       if(image==='none'&&(color==='transparent'||color==='rgba(0, 0, 0, 0)'))continue
       const rgb=color.match(/[0-9.]+/g)?.map(Number)
       const pale=rgb&&rgb.length>=3&&(.299*rgb[0]+.587*rgb[1]+.114*rgb[2])>150
       const path=pale?'standard-doodles-dark.svg':'journeys-doodles.svg'
       const values=[image,cs.backgroundSize,cs.backgroundPosition,cs.backgroundRepeat,
         cs.backgroundBlendMode,cs.backgroundAttachment,cs.backgroundOrigin,cs.backgroundClip]
       const layer=[`url("/images/candy/${path}")`,'1000px 700px','center top',
         'repeat','normal','scroll','padding-box','border-box']
       saved.set(el,keys.map(key=>[key,el.style.getPropertyValue(key),el.style.getPropertyPriority(key)]))
       keys.forEach((key,i)=>el.style.setProperty(key,image==='none'?layer[i]:`${layer[i]}, ${values[i]}`,'important'))
     }
   }
   function schedule(){cancelAnimationFrame(frame);frame=requestAnimationFrame(paint)}
   paint()
   const observer=new MutationObserver(schedule)
   observer.observe(root,{childList:true,subtree:true,attributes:true,attributeFilter:['data-destination-theme']})
   window.addEventListener('resize',schedule)
   return ()=>{observer.disconnect();window.removeEventListener('resize',schedule);cancelAnimationFrame(frame);restore()}
 },[])
 return <span hidden aria-hidden="true" ref={anchor}/>
}
