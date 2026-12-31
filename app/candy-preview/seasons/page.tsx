import SeasonLink from 'next/link'
import { editorialPhotos } from '../CandyEditorialAssets'
import type { Metadata } from 'next'
import CandyRoom from '../CandyRoom'
import s from './Postcard.module.css'

export const metadata: Metadata = {
  alternates: {canonical:null},
  description: "Find seasonal travel inspiration and discover destinations for your next holiday.", title: "Where to Travel by Season", robots: { index: false, follow: false } }
const quarters = [
  {id:'1',months:'JAN – MAR',name:'Fresh starts',line:'NEW YEAR. NEW VIEWS.',tone:'mango',ideas:[['Thailand','Explore city streets and choose coastal stays suited to your dates.'],['Sri Lanka','Consider cultural sites and a coastal escape; choose the coast for the season.'],['United Arab Emirates','Combine city sights and outdoor experiences as conditions allow.']]},
  {id:'2',months:'APR – JUN',name:'Sun seekers',line:'LONG DAYS. BIG PLANS.',tone:'cobalt',ideas:[['Japan','Discover gardens, neighbourhoods and cultural landmarks; weather varies across the country.'],['Switzerland','Consider lakes, towns and scenic rail travel; mountain access varies by date.'],['Italy','Mix historic cities and coastal scenery, with room for local discoveries.']]},
  {id:'3',months:'JUL – SEP',name:'Go a little wild',line:'TAKE THE SCENIC ROUTE.',tone:'lime',ideas:[['Kenya','Consider wildlife experiences and open landscapes; sightings are never guaranteed.'],['Indonesia','Explore cultural landmarks and coastal stays, checking conditions for your island.'],['Tanzania','Consider wildlife outings and nature experiences suited to your group.']]},
  {id:'4',months:'OCT – DEC',name:'Finish in style',line:'MAKE THE YEAR COUNT.',tone:'pink',ideas:[['Vietnam','Explore food, cities and landscapes; choose regions around local weather.'],['United Arab Emirates','Mix urban attractions, cultural landmarks and outdoor activities.'],['Singapore','Enjoy a city break with food, gardens and family-friendly experiences.']]},
] as const

export default async function SeasonalEscapes({searchParams}:{searchParams:Promise<{quarter?:string|string[]}>}) {
  const params=await searchParams
  const active=quarters.find(q=>q.id===(typeof params.quarter==='string'?params.quarter.replace(/^0(?=[1-4]$)/,''):''))
  const season=active ?? quarters[0]
  const photos: Record<string,string> = {
    Switzerland:'/images/retro/seasons/switzerland.webp',
    Singapore:'/images/home/hotels/marina-bay-sands.webp',
  }
  return <CandyRoom theme="seasons" label="Chasing Seasons">
    <div className={s.stage} data-tone={season.tone}>
      <div className={s.scene}>
        <div className={s.stamp} aria-hidden="true">
          <div><span>INDIA</span><span>₹5</span><small>Madras Central</small></div>
          <svg viewBox="0 0 120 42" fill="none" stroke="currentColor" strokeWidth="2">
            {[5,14,23,32].map(y=><path key={y} d={`M1 ${y} q15 -7 30 0 t30 0 t30 0 t30 0`}/>)}
          </svg>
        </div>
        <div className={s.ribbon}>The Art of Taking Leave</div>
        <nav className={s.tabs} aria-label="Choose travel quarter">
          {quarters.map(q=><SeasonLink key={q.id} href={`/seasons?quarter=${q.id}`} scroll={false}
            data-tone={q.tone} aria-current={season===q?'page':undefined}>
            <strong>Q{q.id}</strong>{q.months}
          </SeasonLink>)}
        </nav>
        <article className={s.card} data-candy-card="">
          <div className={s.art}>
            <svg preserveAspectRatio="none" viewBox="0 0 320 180" aria-hidden="true">
              <defs>
                <clipPath id="miniature"><path d={outlines[season.id]}/></clipPath>
                <clipPath id="foreground"><path d={foreground[season.id]}/></clipPath>
                {/* Key out the coral studio backdrop above the base only. */}
                <filter id="coral" colorInterpolationFilters="sRGB">
                  <feComponentTransfer>
                    <feFuncR type="table" tableValues={season.id==="1" ? "1 1 1 1 1 1 1 1 1 .7 0 0 0 0 0 0 0" : "1 1 1 1 1 1 1 1 1 1 1 1 1 .55 0 0 0"}/>
                    <feFuncG type="table" tableValues={season.id==="1" ? "1 1 1 .9 .05 0 0 0 0 0 .75 1 1 1 1 1 1" : "1 1 1 1 1 .6 0 0 0 0 .75 1 1 1 1 1 1"}/>
                    <feFuncB type="table" tableValues={season.id==="1" ? "1 1 .4 0 0 0 0 .3 1 1 1 1 1 1 1 1 1" : "1 1 1 .8 .05 0 0 .3 1 1 1 1 1 1 1 1 1"}/>
                  </feComponentTransfer>
                  <feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  2 2 2 0 -.15"/>
                  <feComposite in="SourceGraphic" operator="in"/>
                </filter>
                <image id="season-art" href={`/images/candy/seasons/q${season.id}.webp`} width="320" height="180"/>
              </defs>
              <g clipPath="url(#miniature)">
                <use href="#season-art" filter="url(#coral)"/>
                <use href="#season-art" clipPath="url(#foreground)"/>
              </g>
            </svg>
          </div>
          <div className={s.copy}>
            <div className={s.months}>{season.months}</div>
            <h1><span>Q{season.id}</span> {season.name}</h1>
            <div className={s.line}>{season.line.toLowerCase().replace(/(^|\. )\w/g,x=>x.toUpperCase())}</div>
            <div className={s.photos}>
              {season.ideas.map(([name,description])=><figure key={name} title={description}>
                <img src={photos[name] ?? editorialPhotos[name]} alt={name}/>
                <figcaption>{name==='United Arab Emirates'?'UAE':name}</figcaption>
              </figure>)}
            </div>
            <SeasonLink className={s.explore} data-candy-action="" href={`/journeys?quarter=${season.id}`}>Explore Journeys →</SeasonLink>
          </div>
        </article>
        <img className={s.station} src="/images/our-story/editorial/chennai.webp" alt=""/>
      </div>
    </div>
  </CandyRoom>
}

// Follow the silhouettes in the homepage artwork's 320 × 180 view box.
const outlines = {
  1:'M16 44L77 29 98 16 119 0 168 8 170 35 218 37 227 58 239 133 225 140 215 154 114 149 64 155Q14 163 54 132L54 118 16 112Z',
  2:'M40 0H275V80L229 86 241 108Q280 114 271 139Q261 170 166 170Q59 168 49 126Z',
  3:'M13 9H300V120L284 130Q302 137 293 154Q286 170 148 166Q17 167 21 150Z',
  4:'M16 7H300V119L286 121Q304 146 290 154Q272 166 137 163Q29 165 26 151Z'
}

const foreground = {
  1:'M35 148L54 135 60 116 105 115 106 130 124 56 225 58 235 103 271 93 272 150 285 167H35Z',
  2:'M48 131L63 107 85 99 114 92 156 73 181 102 209 98 228 96 241 109 274 123V175H48Z',
  3:'M21 140L47 131 80 127 112 119 197 117 259 120 294 140V170H21Z',
  4:'M26 142L48 109 98 90 210 90 277 117 299 139V170H26Z'
}
