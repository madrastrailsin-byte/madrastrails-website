import s from './CandyDestinationLoading.module.css'

export default function CandyDestinationLoading({layer='local'}:{layer?:'local'|'transition'}){
  return (
<div className={s.screen} data-candy-destination-loader="true" data-candy-loader-layer={layer} role="status" aria-live="polite">
<div className={s.top}><div className={s.brand}>MadrasTrails<small>BEYOND BOUNDARIES</small></div><div className={s.code}>DEPARTURE<strong>MAA ✦ EARTH</strong></div></div>
<div className={s.center} aria-label="World loading">
<svg className={s.orbit} viewBox="0 0 760 430" fill="none" aria-hidden="true">
  <ellipse cx="380" cy="215" rx="327" ry="152" transform="rotate(-13 380 215)" stroke="#173d38" opacity=".22" strokeWidth="1.2"/>
  <path d="M83 288C-3 195 239 59 476 48c141-6 211 13 228 49" stroke="#63213e" opacity=".40" strokeWidth="2" strokeLinecap="round" className={s.flight}/>
  <path d="M66 294c47 82 256 121 461 43 94-36 154-80 179-119" stroke="#63213e" opacity=".35" strokeWidth="2" strokeLinecap="round" className={s.flight}/>
  <g transform="translate(650 49) rotate(-8)"><g className={s.plane}><path d="M-24 11L54-14L18 42L7 18Z" fill="#63213e" stroke="#63213e" strokeWidth="2" strokeLinejoin="round"/><path d="M7 18L54-14L15 27L11 40Z" fill="#fff3db"/><path d="M15 27L18 42L11 40Z" fill="#173d38"/></g></g>
  <g stroke="#173d38" strokeWidth="2" opacity=".6"><path d="M81 112v18m-9-9h18M669 331v18m-9-9h18"/><circle cx="65" cy="294" r="4" fill="#63213e" stroke="none"/></g>
</svg>
<div className={s.copy}><div className={s.overline}>THE WORLD AWAITS</div><h1 className={s.title}><span>World</span><strong>Loading.</strong></h1><p className={s.tanglish}>Ooru sutha ready-ah?</p><div className={s.indicator} aria-hidden="true"></div><p className={s.status}>Getting your world ready</p></div>
</div><div className={s.bottom}><span>DESTINATIONS / THE CANDY EDITION</span><span>MADE IN MADRAS. MADE FOR THE WORLD.</span></div></div>
  )
}
