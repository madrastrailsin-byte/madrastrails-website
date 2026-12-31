'use client'
// CANDY ENCYCLOPEDIA COUNTRY ART V1
// CANDY PREMIUM COUNTRY ART V1
// CANDY UNIVERSAL MAP & SCENERY V1
import {CandyUniversalCountryMap,CandyUniversalScenery,candyLegacyArtEnabled} from './CandyUniversalCountryArt'
import {candyPremiumCountryArt} from './CandyPremiumCountryArt'
import {candyCountryArt,candyCountryPhotos,candyLocalPhotoPaths} from './CandyCountryArt'
import {useEffect,useId,useMemo,useState,useRef} from 'react'
import Image from 'next/image'
import Link from 'next/link'
import type {Destination} from './DestinationStudio'
import {encyclopedia} from './DestinationEncyclopediaData'
import s from './DestinationEncyclopedia.module.css'

const norm=(v:string)=>v.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
const months=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']

function offsetFromChennai(zone:string){
  try {
    const raw=new Intl.DateTimeFormat('en-US',{timeZone:zone,timeZoneName:'shortOffset'}).formatToParts(new Date()).find(p=>p.type==='timeZoneName')?.value||'GMT'
    const match=raw.match(/^GMT([+-])(\d{1,2})(?::(\d{2}))?$/)
    if(!match&&raw!=='GMT')return 'See time zone'
    const local=match?(match[1]==='-'?-1:1)*(Number(match[2])*60+Number(match[3]||0)):0
    const delta=local-330
    if(!delta)return 'Same as Chennai'
    const abs=Math.abs(delta),h=Math.floor(abs/60),m=abs%60
    return `${h?h+'h ':''}${m?m+'m ':''}${delta<0?'behind':'ahead'}`.trim()
  } catch {return 'See time zone'}
}

const artRoot='/images/candy/encyclopedia-clay/'
function ClayIcon({name}:{name:string}){
 return <img className={s.clayIcon} src={`${artRoot}${name}.webp`} alt="" aria-hidden="true"/>
}
function ClayPyramids(){
 return <img className={s.clayArt} src={`${artRoot}egypt-header.webp`} alt="" aria-hidden="true"/>
}

// CANDY ENCYCLOPEDIA CONTENT ROLLOUT V1
const candyEditorialTaglines: Record<string,string> = {
  "albania": "Riviera beaches, mountain villages and ancient heritage.",
  "algeria": "Saharan landscapes, historic cities and Mediterranean coastline.",
  "argentina": "Andean peaks, Patagonia and lively city streets.",
  "armenia": "Mountain monasteries, stone architecture and ancient heritage.",
  "australia": "Iconic coastlines, outback landscapes and lively cities.",
  "austria": "Alpine villages, imperial palaces and musical heritage.",
  "azerbaijan": "Caspian shores, old-city lanes and modern skylines.",
  "bahamas": "Clear turquoise waters and sunlit island escapes.",
  "bahrain": "Island heritage, historic forts and waterfront streets.",
  "bangladesh": "River landscapes, lush countryside and cultural heritage.",
  "belgium": "Medieval streets, canals and chocolate traditions.",
  "bhutan": "Himalayan valleys, mountain monasteries and peaceful trails.",
  "bolivia": "Salt flats, highland landscapes and colourful traditions.",
  "bosniaandherz": "Stone bridges, mountain valleys and cultural heritage.",
  "bosniaandherzegovina": "Stone bridges, mountain valleys and cultural heritage.",
  "botswana": "Delta waterways, wild landscapes and unforgettable safaris.",
  "brazil": "Tropical landscapes, iconic cities and joyful culture.",
  "brunei": "Rainforest landscapes and ornate golden-domed architecture.",
  "bulgaria": "Mountain monasteries, old towns and Black Sea shores.",
  "burma": "Historic pagodas, lakes and river landscapes.",
  "cambodia": "Temple ruins, tranquil countryside and riverside towns.",
  "canada": "Rocky Mountain lakes, vast forests and vibrant cities.",
  "chile": "Desert horizons, Andean landscapes and Patagonian scenery.",
  "china": "Ancient landmarks, dramatic landscapes and modern cities.",
  "colombia": "Colourful towns, coffee landscapes and Caribbean shores.",
  "costarica": "Rainforests, volcanoes and wildlife-rich tropical shores.",
  "croatia": "Adriatic islands, walled cities and turquoise shores.",
  "cuba": "Colourful streets, classic architecture and Caribbean coastlines.",
  "cyprus": "Mediterranean beaches, ancient ruins and mountain villages.",
  "czechia": "Storybook spires, cobbled lanes and Bohemian heritage.",
  "czechrepublic": "Storybook spires, cobbled lanes and Bohemian heritage.",
  "denmark": "Colourful harbours, cycling streets and cosy corners.",
  "dominicanrep": "Palm-lined beaches, mountain landscapes and historic streets.",
  "dominicanrepublic": "Palm-lined beaches, mountain landscapes and historic streets.",
  "ecuador": "Andean volcanoes, cloud forests and island wildlife.",
  "estonia": "Medieval lanes, quiet forests and Baltic shores.",
  "ethiopia": "Highland landscapes, historic churches and ancient traditions.",
  "fiji": "Coral lagoons, palm-lined islands and Pacific traditions.",
  "georgia": "Caucasus peaks, ancient churches and welcoming cities.",
  "germany": "Fairytale castles, forest trails and historic towns.",
  "ghana": "Coastal forts, lively markets and rich cultural traditions.",
  "greatbritain": "Royal landmarks, rolling hills and legendary cities.",
  "greece": "Ancient wonders and whitewashed island villages.",
  "hongkong": "Harbour skylines, island trails and bustling streets.",
  "hungary": "Danube panoramas, thermal baths and grand architecture.",
  "iceland": "Waterfalls, volcanic landscapes and glacial wonders.",
  "india": "Vibrant traditions, monumental heritage and diverse landscapes.",
  "indonesia": "Volcanic islands, lush rice terraces and coastal temples.",
  "iran": "Persian gardens, tiled architecture and mountain landscapes.",
  "iraq": "Ancient heritage, river landscapes and historic cities.",
  "ireland": "Emerald landscapes, coastal cliffs and lively towns.",
  "israel": "Historic cities, Mediterranean shores and desert landscapes.",
  "jamaica": "Tropical mountains, music and Caribbean beaches.",
  "japan": "Cherry blossoms, mountain silhouettes and timeless temples.",
  "jordan": "Rose-red Petra, desert valleys and ancient wonders.",
  "kazakhstan": "Vast steppes, alpine lakes and modern cityscapes.",
  "kenya": "Wildlife-filled savannahs and dramatic Rift Valley scenery.",
  "koreasouth": "Royal palaces, mountain trails and vibrant city life.",
  "kuwait": "Gulf waterfronts, modern towers and cultural heritage.",
  "kyrgyzstan": "High mountain pastures, yurts and crystal-clear lakes.",
  "laos": "Mekong landscapes, golden temples and quiet mountain towns.",
  "latvia": "Art Nouveau streets, forests and Baltic beaches.",
  "lebanon": "Mountain scenery, coastal cities and ancient architecture.",
  "lithuania": "Old-town charm, lakes and Baltic coastal landscapes.",
  "luxembourg": "Fortified valleys, wooded trails and historic streets.",
  "macao": "Historic streets, waterfront views and colourful architecture.",
  "macau": "Historic streets, waterfront views and colourful architecture.",
  "macedonia": "Lakeside towns, mountain scenery and historic churches.",
  "madagascar": "Baobab avenues, unique wildlife and tropical coastlines.",
  "malaysia": "Rainforest adventures, island shores and multicultural cities.",
  "maldives": "Turquoise lagoons, coral islands and overwater escapes.",
  "malta": "Honey-coloured fortresses and Mediterranean waters.",
  "mauritius": "Turquoise lagoons, volcanic peaks and island culture.",
  "mexico": "Ancient pyramids, colourful towns and Caribbean shores.",
  "monaco": "Mediterranean panoramas and glamorous harbour life.",
  "mongolia": "Open steppes, desert horizons and nomadic traditions.",
  "montenegro": "Mountain-backed bays and Adriatic old towns.",
  "morocco": "Colourful medinas, mountain villages and Sahara horizons.",
  "mozambique": "Indian Ocean beaches and colourful coastal heritage.",
  "myanmar": "Historic pagodas, lakes and river landscapes.",
  "namibia": "Towering desert dunes, wildlife landscapes and rugged shores.",
  "nepal": "Himalayan panoramas, temples and mountain villages.",
  "newzealand": "Alpine peaks, glacial lakes and spectacular coastal scenery.",
  "nigeria": "Vibrant cities, forest landscapes and cultural traditions.",
  "northmacedonia": "Lakeside towns, mountain scenery and historic churches.",
  "norway": "Spectacular fjords, mountain roads and coastal villages.",
  "oman": "Mountain wadis, historic forts and Arabian shores.",
  "pakistan": "Mountain valleys, historic architecture and diverse landscapes.",
  "panama": "Canal heritage, rainforest trails and tropical islands.",
  "paraguay": "River landscapes, forested countryside and cultural traditions.",
  "peru": "Andean valleys, ancient Inca heritage and dramatic landscapes.",
  "philippines": "Turquoise lagoons, tropical islands and palm-lined shores.",
  "poland": "Historic squares, mountain landscapes and rich traditions.",
  "portugal": "Atlantic shores, tiled streets and golden sunsets.",
  "qatar": "Waterfront skylines, desert landscapes and cultural landmarks.",
  "republicofkorea": "Royal palaces, mountain trails and vibrant city life.",
  "romania": "Carpathian landscapes, medieval towns and castles.",
  "russia": "Grand architecture, historic cities and vast landscapes.",
  "rwanda": "Rolling green hills, lakes and montane forests.",
  "saudiarabia": "Desert rock formations, ancient heritage and coastal landscapes.",
  "senegal": "Atlantic shores, colourful cities and rich musical heritage.",
  "serbia": "Riverside cities, monasteries and forested mountains.",
  "seychelles": "Granite-backed beaches and lush tropical islands.",
  "singapore": "Garden skylines, vibrant neighbourhoods and island escapes.",
  "slovakia": "Castles, mountain trails and peaceful historic towns.",
  "slovenia": "Alpine lakes, green valleys and charming old towns.",
  "southafrica": "Wildlife adventures, coastal roads and mountain-backed cities.",
  "southkorea": "Royal palaces, mountain trails and vibrant city life.",
  "spain": "Sunlit plazas, vibrant culture and coastal escapes.",
  "srilanka": "Tea-covered hills, ancient heritage and tropical beaches.",
  "sweden": "Island cities, peaceful forests and Nordic design.",
  "taiwan": "Mountain scenery, night markets and coastal escapes.",
  "tajikistan": "Pamir landscapes, mountain passes and deep valleys.",
  "tanzania": "Wildlife plains, mountain peaks and island shores.",
  "thailand": "Golden temples, tropical islands and lively markets.",
  "tunisia": "Ancient ruins, whitewashed towns and Mediterranean shores.",
  "turkey": "Ancient cities, surreal landscapes and coastal escapes.",
  "turkiye": "Ancient cities, surreal landscapes and coastal escapes.",
  "turkmenistan": "Desert landscapes and distinctive architecture.",
  "uae": "Desert horizons, glittering skylines and coastal escapes.",
  "uganda": "Green highlands, freshwater lakes and forest adventures.",
  "uk": "Royal landmarks, rolling hills and legendary cities.",
  "unitedarabemirates": "Desert horizons, glittering skylines and coastal escapes.",
  "unitedkingdom": "Royal landmarks, rolling hills and legendary cities.",
  "unitedstates": "Iconic cities, national parks and extraordinary road trips.",
  "unitedstatesofamerica": "Iconic cities, national parks and extraordinary road trips.",
  "uruguay": "Atlantic beaches, historic streets and gentle countryside.",
  "usa": "Iconic cities, national parks and extraordinary road trips.",
  "uzbekistan": "Silk Road cities, turquoise domes and tiled courtyards.",
  "venezuela": "Dramatic waterfalls, mountain landscapes and Caribbean shores.",
  "vietnam": "Limestone bays, lantern-lit towns and scenic rice terraces.",
  "zambia": "River landscapes, mighty waterfalls and wildlife adventures.",
  "zimbabwe": "Waterfall panoramas, wildlife and ancient stone heritage."
}

function Guide({item}:{item:Destination}){
 const candyPremium = item.id === 'egypt' ? undefined : candyPremiumCountryArt[item.id]

 const candyResolvedPhoto = item.id === 'egypt' ? item.image : (item.image && (!item.image.startsWith('/images/') || candyLocalPhotoPaths.has(item.image)) ? item.image : (candyCountryPhotos[item.id] ?? null))
 const candyContentOnly = item.id !== 'egypt' && !candyPremium
 const candyFullIntro = item.intro?.trim() || ''
 const candyIntroWords = candyFullIntro.split(/\s+/)
 const candyContentTagline = candyEditorialTaglines[item.id] || (candyFullIntro.length <= 110 ? candyFullIntro : candyIntroWords.slice(0,14).join(' ')+'…') || item.vibe
 const candyContentPhotoBanner = candyContentOnly && candyResolvedPhoto && candyResolvedPhoto.startsWith('/images/') && candyLocalPhotoPaths.has(candyResolvedPhoto) ? candyResolvedPhoto : null


 const [expanded,setExpanded]=useState(false)
 const detailsId=useId()
 const body=useRef<HTMLDivElement>(null)
 useEffect(()=>{body.current?.scrollTo({top:0})},[expanded])
 const facts=encyclopedia[item.id]
 const time=facts?offsetFromChennai(facts.timeZone):''
 return <>
   <header data-candy-universal-art="true" data-candy-premium-art={Boolean(candyPremium)} data-candy-content-only={candyContentOnly} data-candy-country-art={item.id !== 'egypt' && Boolean(candyCountryArt[item.id])} className={s.heroHead} data-egypt={item.id==='egypt'}>
    <div><span className={s.kicker}>{item.region} / {item.vibe}</span><h2>{item.name}</h2>{candyPremium && <p className={s.tagline}>{candyPremium.tagline}</p>}{candyContentOnly && candyContentTagline && <p className={s.tagline}>{candyContentTagline}</p>}{item.id==='egypt'&&<p className={s.tagline}>Land of pharaohs and timeless wonders.</p>}</div>
    {candyLegacyArtEnabled() && (candyPremium ? <img className={s.clayArt} src={candyPremium.header} alt="" aria-hidden="true"/> : (item.id !== 'egypt' && candyCountryArt[item.id] ? <img className={s.clayArt} src={candyCountryArt[item.id]} alt="" aria-hidden="true"/> : (item.id==='egypt'&&<ClayPyramids/>)))}<CandyUniversalCountryMap/>
   </header>
   <div className={s.scroll} ref={body}>
   <div className={s.quick}>
    {!expanded&&<div className={s.featureRow} data-has-wow={Boolean(facts)}>
     {candyResolvedPhoto&&<div className={s.photo}><Image src={candyResolvedPhoto} alt={`${item.name} travel scenery`} fill sizes="(max-width:850px) 90vw, 28vw"/>{/* CANDY ENCYCLOPEDIA PHOTO CREDITS V1 */}{candyResolvedPhoto?.startsWith('/images/candy/encyclopedia-photos/commons-') && <a href={`/images/candy/encyclopedia-photos/photo-credits.html#${encodeURIComponent(item.id)}`} target="_blank" rel="noopener noreferrer" style={{position:'absolute',bottom:4,right:6,zIndex:2,background:'rgba(0,0,0,.70)',color:'#fff',fontSize:9,lineHeight:1.2,padding:'3px 5px',borderRadius:4,textDecoration:'underline'}}>Photo credit</a>}</div>}
     {facts&&<div className={s.wow}><strong><span aria-hidden="true">★</span> WOW FACTOR</strong><p>{facts.wow}</p></div>}
    </div>}
    {!candyPremium && (!candyContentOnly || candyFullIntro !== candyContentTagline) && (!expanded&&item.id!=='egypt'&&item.intro&&<p className={s.intro}>{item.intro}</p>)}
    {facts&&<dl className={s.facts}>
     {[
      ['flight','From Chennai',facts.flight],['time','Time difference',time],
      ['currency','Currency',facts.currency],['visa','Visa (Indian passport)',facts.visa],
      ['duration','Ideal stay',facts.days]
     ].map(([symbol,label,value])=><div key={label}><dt><ClayIcon name={symbol}/><span>{label}</span></dt><dd>{value}</dd></div>)}
    </dl>}
   </div>
   <div id={detailsId} className={s.detail} data-expanded={expanded}>
    {facts?<>
     <details className={s.chapter}><summary><ClayIcon name="season"/>Best time to visit</summary><div className={s.chapterBody}><p className={s.seasonShort}>{facts.season}</p>{expanded&&<><div className={s.months}>{months.map((m,i)=><span key={m} data-best={facts.months.includes(i+1)}>{m}</span>)}</div><p>{facts.seasonNote}</p><p><b>Recommended stay:</b> {facts.days} for a first visit.</p></>}</div></details>
     <details className={s.chapter}><summary><ClayIcon name="flight"/>Before you fly</summary><div className={s.chapterBody}><p>{facts.flightNote}</p><p>{facts.timeNote}</p><p><b>Currency:</b> {facts.currency}</p><p>{facts.visaNote}</p><a href={facts.visaUrl} target="_blank" rel="noreferrer">Check current visa requirements ↗</a></div></details>
     <details className={s.chapter}><summary><ClayIcon name="places"/>Must-see places</summary><div className={s.chapterBody}><ul>{facts.places.map(place=><li key={place}>{place}</li>)}</ul></div></details>
     <details className={s.chapter}><summary><ClayIcon name="transport"/>Getting around</summary><div className={s.chapterBody}><p>{facts.transport}</p></div></details>
     <details className={s.chapter}><summary><ClayIcon name="food"/>Food for vegetarians</summary><div className={s.chapterBody}><p>{facts.food}</p></div></details>
     <details className={s.chapter}><summary><ClayIcon name="shopping"/>Shopping & souvenirs</summary><div className={s.chapterBody}><p>{facts.shopping}</p><p>{facts.souvenirs}</p></div></details>
     <details className={s.chapter}><summary><ClayIcon name="info"/>Good to know</summary><div className={s.chapterBody}><p>{facts.tips}</p></div></details>
     <details className={s.sources}><summary>Sources & review date</summary><p>Reviewed {facts.reviewed}. Flight schedules, entry rules and travel conditions can change.</p>{facts.sources.map(source=><a key={source.url} href={source.url} target="_blank" rel="noreferrer">{source.label} ↗</a>)}</details>
    </>:<>
      {item.highlights?.length>0&&<details className={s.chapter}><summary><ClayIcon name="places"/>Things to explore</summary><div className={s.chapterBody}><ul>{item.highlights.map(p=><li key={p}>{p}</li>)}</ul></div></details>}
      <details className={s.chapter}><summary><ClayIcon name="info"/>Travel essentials</summary><div className={s.chapterBody}><p>Our detailed guide for this destination is being researched. Ask our team for current flight options, entry rules, seasons and vegetarian meal arrangements.</p></div></details>
    </>}
   </div>
   </div>
   <div data-candy-universal-art="true" data-candy-premium-art={Boolean(candyPremium)} className={s.actions} data-egypt={item.id==='egypt'} data-candy-photo-banner={Boolean(candyContentPhotoBanner)}>
    <CandyUniversalScenery/>

    {candyLegacyArtEnabled() && (candyContentPhotoBanner && <div className={s.candyContentScenicFooter} aria-hidden="true" style={{backgroundImage: `url(${JSON.stringify(candyContentPhotoBanner)})`}}/>)}
    {candyLegacyArtEnabled() && (candyPremium && <div className={s.premiumScenicFooter} aria-hidden="true" style={{backgroundImage: 'url('+candyPremium.footer+')'}}/>)}

     {expanded?<>
       <button type="button" className={s.backGuide} aria-expanded={expanded} aria-controls={detailsId} onClick={()=>setExpanded(false)}>← Quick guide</button>
       <Link className={s.plan} href={`/plan?${new URLSearchParams({destination:item.name}).toString()}`}>Plan my trip →</Link>
     </>:<button type="button" className={s.explore} aria-expanded={expanded} aria-controls={detailsId} onClick={()=>setExpanded(true)}>Explore {item.name} <span aria-hidden="true">→</span></button>}
   </div>
 </>
}

export default function DestinationEncyclopedia({destinations,item,onSelect}:{destinations:Destination[];item:Destination;onSelect:(id:string)=>void}){
 const [query,setQuery]=useState(''),[open,setOpen]=useState(false)
 const id=useId()
 const matches=useMemo(()=>destinations.filter(d=>norm(d.name).includes(norm(query.trim()))),[destinations,query])
 const input=useRef<HTMLInputElement>(null)
 function closeResults(){input.current?.focus({preventScroll:true});setOpen(false)}
 function select(value:string){onSelect(value);setQuery('');closeResults()}
 return <aside className={s.panel} data-candy-card="" data-candy-guide-total={destinations.length} data-candy-guide-covered={destinations.filter(d=>Boolean(encyclopedia[d.id])).length} data-candy-guide-missing={destinations.filter(d=>!encyclopedia[d.id]).map(d=>d.id).join(',')} aria-label="Destination encyclopedia">
   <div className={s.search} onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget))setOpen(false)}}>
    <label htmlFor={id}>FIND YOUR NEXT STOP</label>
    <input ref={input} id={id} type="search" placeholder="Search a destination" autoComplete="off" value={query} onFocus={()=>setOpen(true)} onChange={e=>{setQuery(e.target.value);setOpen(true)}} onKeyDown={e=>{if(e.key==='Escape')setOpen(false);if(e.key==='Enter'&&matches.length){e.preventDefault();select(matches[0].id)}if(e.key==='ArrowDown'){e.preventDefault();e.currentTarget.parentElement?.querySelector<HTMLButtonElement>('button')?.focus()}}}/>
    {open&&<div className={s.results} aria-label="Matching destinations" onKeyDown={e=>{
      if(e.key==='Escape'){e.preventDefault();closeResults();return}
      if(e.key!=='ArrowDown'&&e.key!=='ArrowUp')return
      e.preventDefault()
      const buttons=Array.from(e.currentTarget.querySelectorAll('button'))
      const i=buttons.findIndex(button=>button===e.target)
      if(e.key==='ArrowUp'&&i===0)input.current?.focus()
      else buttons[i+(e.key==='ArrowUp'?-1:1)]?.focus()
    }}>{matches.length?matches.map(d=><button key={d.id} type="button" onClick={()=>select(d.id)}>{d.name}<span>{d.region}</span></button>):<p>No matching destination.</p>}</div>}
   </div>
   <Guide key={item.id} item={item}/>
 </aside>
}
