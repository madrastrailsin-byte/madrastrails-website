
'use client'

import {useState,useRef,useEffect,useId} from 'react'
import type {ReactNode} from 'react'
import {ServiceDetails} from './services/ServicesComic'
import {services} from './services/ServiceSpotlightData'
import s from './services/ServicesComic.module.css'

export default function CandyLiveServiceLink({
 href,className,children
}:{
 href:string;
 className?:string;
 children:ReactNode
}){
 const [open,setOpen]=useState(false)
 const dialog=useRef<HTMLDialogElement>(null)
 const trigger=useRef<HTMLAnchorElement>(null)
 const titleId=useId()

 const id=href.split('service=')[1]?.split('&')[0]
 const active=services.find(item=>item.id===id)

 useEffect(()=>{
   if(!open||!dialog.current)return

   const previous=document.body.style.overflow

   dialog.current.showModal()
   document.body.style.overflow='hidden'

   return ()=>{
     document.body.style.overflow=previous
   }
 },[open])

 return <>
   <a href={href}
      ref={trigger}
      className={className}
      aria-haspopup="dialog"
      onClick={e=>{
        if(!active||e.ctrlKey||e.metaKey||
           e.shiftKey||e.altKey)return
        e.preventDefault()
        setOpen(true)
      }}>
     {children}
   </a>

   <div className={`${s.comic} ${s.liveServicePortal}`}>
     <dialog ref={dialog}
       className={s.dialog}
       aria-labelledby={titleId}
       onClose={()=>{
         setOpen(false)
         trigger.current?.focus({preventScroll:true})
       }}
       onClick={e=>{
         if(e.target===e.currentTarget)
           dialog.current?.close()
       }}>
       {open&&active&&<ServiceDetails
         active={active}
         titleId={titleId}
         onClose={()=>dialog.current?.close()}/>}
     </dialog>
   </div>
 </>
}
