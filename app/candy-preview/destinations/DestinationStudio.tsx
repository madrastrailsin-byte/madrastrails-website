'use client'
import DestinationEncyclopedia from './DestinationEncyclopedia'
import CandyVisualStandard from '../CandyVisualStandard'
import CandyMassHomeArrow from '../CandyMassHomeArrow'
import {useState} from 'react'
import CandyGlobe from './CandyGlobe'
import CandyDestinationLoading from './CandyDestinationLoading'
import s from './CandyGlobe.module.css'
export type Destination = {id:string;name:string;region:string;vibe:string;intro:string;highlights:string[];image:string|null}
const themes = ['mango','mint','aqua','peach','lavender','lemon','paper'] as const
const destinationThemes: Record<string, typeof themes[number]> = {egypt:'mango',austria:'mint',indonesia:'aqua',kenya:'peach',japan:'paper',switzerland:'lavender',france:'lemon',italy:'peach',maldives:'aqua',srilanka:'mint',thailand:'mango',singapore:'lavender'}
function destinationTheme(id:string){ return destinationThemes[id] ?? themes[Array.from(id).reduce((h,c)=>(h*31+c.charCodeAt(0))>>>0,0)%themes.length] }
export default function DestinationStudio({destinations,initial,returnToDiscover=false}:{destinations:Destination[];initial:string;returnToDiscover?:boolean}){
  const [candyGlobeLoading,setCandyGlobeLoading]=useState(true)

 const [selected,setSelected]=useState(initial||'egypt')
 const item=destinations.find(d=>d.id===selected)||destinations.find(d=>d.id==='egypt')||destinations[0]
 return (<>{candyGlobeLoading&&<CandyDestinationLoading/>}{<main data-candy-standard="true" className={s.world} data-candy-encyclopedia="true" data-destination-theme={destinationTheme(item?.id??'egypt')} aria-label="Candy destinations"><CandyVisualStandard/>
   <CandyMassHomeArrow className={s.return} href={returnToDiscover?"/#places":"/"}/>
   <section className={s.visual} aria-label="Interactive world globe"><div className={s.topline}></div><div className={s.heading}><span>WHERE TO NEXT?</span><h1><span>EXPLORE</span><em>THE WORLD</em></h1></div>
   <CandyGlobe onGlobeLoadingChange={loading=>{setCandyGlobeLoading(loading);if(!loading)window.dispatchEvent(new Event('candy:destination-ready'))}} destinations={destinations} selected={selected} onSelect={setSelected}/></section>
   <DestinationEncyclopedia destinations={destinations} item={item} onSelect={setSelected}/>
 </main>}</>)
}
