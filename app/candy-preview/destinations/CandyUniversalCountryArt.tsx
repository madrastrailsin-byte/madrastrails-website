// CANDY UNIVERSAL MAP & SCENERY V1
// CANDY CLAY ADVENTURE SHARED V1
// Retain the installed common Guide interface; all destinations share the same art.
import s from './DestinationEncyclopedia.module.css'
export function candyLegacyArtEnabled():boolean { return false }
export function CandyUniversalCountryMap() {
 return <img className={s.universalMapArt} src="/images/candy/encyclopedia-clay/clay-adventure-header.webp" alt="" aria-hidden="true" draggable={false}/>
}
export function CandyUniversalScenery() {
 return <div className={s.universalScenicArt} aria-hidden="true"/>
}
