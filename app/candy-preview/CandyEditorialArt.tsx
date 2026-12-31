import Image from 'next/image'
import type { ReactNode } from 'react'
import { editorialPhotos } from './CandyEditorialAssets'
import s from './CandyEditorialArt.module.css'

const marks: Record<string, ReactNode> = {
  flights: <><path d="M16 76 145 25 99 127 81 84 16 76Z" fill="#fff3db" stroke="#153f3c" strokeWidth="3"/><path d="M81 84 145 25" stroke="#153f3c" strokeWidth="3"/><path d="M20 114Q38 91 69 107" fill="none" stroke="#fff3db" strokeWidth="3" strokeDasharray="5 8"/></>,
  stays: <><rect x="30" y="51" width="108" height="60" rx="7" fill="#fff3db"/><path d="M30 111V38M138 111V78M31 79H138M44 78V60H81V78" stroke="#153f3c" strokeWidth="6" fill="none" strokeLinecap="round"/><circle cx="124" cy="31" r="14" fill="#ffd744"/></>,
  visas: <><rect x="43" y="15" width="83" height="116" rx="8" fill="#153f3c" transform="rotate(-9 85 73)"/><circle cx="85" cy="60" r="22" fill="none" stroke="#ffd744" strokeWidth="3"/><ellipse cx="85" cy="60" rx="11" ry="22" fill="none" stroke="#ffd744" strokeWidth="2"/><path d="M63 60H107M64 98H106" stroke="#ffd744" strokeWidth="3"/></>,
  insurance: <><path d="M85 13 138 34V73C138 103 104 124 85 135 66 124 32 103 32 73V34Z" fill="#fff3db" stroke="#153f3c" strokeWidth="4"/><path d="m60 73 17 17 35-39" fill="none" stroke="#153f3c" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round"/></>,
  forex: <><circle cx="66" cy="77" r="48" fill="#ffd744" stroke="#153f3c" strokeWidth="3"/><circle cx="111" cy="51" r="33" fill="#f5a3bc" stroke="#153f3c" strokeWidth="3"/><text x="66" y="94" textAnchor="middle" fill="#153f3c" fontWeight="900" fontSize="48">₹</text><text x="111" y="63" textAnchor="middle" fill="#153f3c" fontWeight="900" fontSize="33">$</text></>,
  cruises: <><path d="M16 86H151L133 116H45Z" fill="#fff3db" stroke="#153f3c" strokeWidth="3"/><path d="M43 86V48H118V86M65 48V30H94V48" fill="#fff3db" stroke="#153f3c" strokeWidth="3"/><path d="M12 123q17 -8 34 0t34 0t34 0t34 0" fill="none" stroke="#fff3db" strokeWidth="4"/><circle cx="130" cy="23" r="12" fill="#ffd744"/></>,
}
export function CandyEditorialArt({name,label,portrait=false}:{name:string;label:string;portrait?:boolean}){
  const src=editorialPhotos[name]
  if(portrait&&!src)return null
  return <div className={s.art} data-art={name} data-portrait={portrait}>
    {src?<Image src={src} alt={portrait?label:`${label} travel inspiration`} fill sizes="(max-width: 760px) 90vw, 36vw"/>:<svg viewBox="0 0 170 145" role="img" aria-label={`${label} illustration`}><circle cx="85" cy="72" r="61" fill="#254dc0" opacity=".95"/>{marks[name]??<><circle cx="119" cy="38" r="17" fill="#ffd744"/><path d="M16 115 65 46 99 87 120 64 156 115Z" fill="#fff3db"/><path d="M16 115 65 46 77 64 58 66 48 86Z" fill="#c7e977"/><path d="M20 123H150" stroke="#ffd744" strokeWidth="5" strokeLinecap="round"/></>}</svg>}
  </div>
}
