"use client"
import {useRef,useState} from 'react'
import s from './CandyTopJoystick.module.css'
type Direction='left'|'right'|'up'|'down'
export default function CandyTopJoystick({move}:{move:(direction:Direction)=>void}){
  const origin=useRef<{id:number;x:number;y:number}|null>(null)
  const [tilt,setTilt]=useState({x:0,y:0})
  const [dragging,setDragging]=useState(false)
  function reset(){origin.current=null;setDragging(false);setTilt({x:0,y:0})}
  return <div className={s.dock} data-candy-top-joystick="true">
    <button type="button" className={s.control} data-dragging={dragging}
      aria-label="Move arcade joystick to select an experience. Tap for next, or use arrow keys."
      onPointerDown={e=>{if(!e.isPrimary||e.button!==0)return;origin.current={id:e.pointerId,x:e.clientX,y:e.clientY};e.currentTarget.setPointerCapture(e.pointerId);setDragging(true)}}
      onPointerMove={e=>{const p=origin.current;if(!p||p.id!==e.pointerId)return;setTilt({x:Math.max(-22,Math.min(22,(e.clientX-p.x)*.65)),y:Math.max(-10,Math.min(10,(e.clientY-p.y)*-.35))})}}
      onPointerUp={e=>{const p=origin.current;if(!p||p.id!==e.pointerId)return;const dx=e.clientX-p.x,dy=e.clientY-p.y;reset();move(Math.hypot(dx,dy)<12?'right':Math.abs(dx)>=Math.abs(dy)?(dx<0?'left':'right'):(dy<0?'up':'down'))}}
      onPointerCancel={reset} onLostPointerCapture={reset}
      onKeyDown={e=>{const keys:Record<string,Direction>={ArrowLeft:'left',ArrowRight:'right',ArrowUp:'up',ArrowDown:'down'};const d=keys[e.key];if(d){e.preventDefault();move(d)}}}
      onClick={e=>{if(e.detail===0)move('right')}}>
      <svg className={s.art} viewBox="0 0 156 145" aria-hidden="true">
        <defs>
          <linearGradient id="candyStickBaseV2" x1="0" x2="0" y1="0" y2="1"><stop stopColor="#b9634f"/><stop offset="1" stopColor="#73323c"/></linearGradient>
          <linearGradient id="candyStickStemV2"><stop stopColor="#694b3d"/><stop offset=".45" stopColor="#f5d4a2"/><stop offset="1" stopColor="#93674c"/></linearGradient>
          <radialGradient id="candyStickBallV2" cx=".3" cy=".23" r=".85"><stop stopColor="#ffb497"/><stop offset=".45" stopColor="#e26452"/><stop offset="1" stopColor="#862d3c"/></radialGradient>
        </defs>
        <path d="M9 108L15 130Q18 139 29 141H124Q137 138 141 130L147 108Z" fill="#54232f" stroke="#41232a" strokeWidth="3"/>
        <path d="M10 109L29 87H126L147 109Q151 120 135 126H22Q6 120 10 109Z" fill="#f1ca83" stroke="#41232a" strokeWidth="3"/>
        <path d="M18 109L34 93H121L138 109Q139 115 130 119H25Q15 116 18 109Z" fill="url(#candyStickBaseV2)" stroke="#f8dfab" strokeWidth="1.4"/>
        <ellipse cx="77" cy="105" rx="25" ry="10" fill="#39262a" stroke="#e4bb83" strokeWidth="1.8"/>
        <g className={s.lever} style={{transform:`rotate(${tilt.x}deg) scaleY(${1+tilt.y/100})`}}>
          <path d="M70 104L71 38H84L85 104Q77 111 70 104Z" fill="url(#candyStickStemV2)" stroke="#563238" strokeWidth="2.5"/>
          <circle cx="77" cy="30" r="26" fill="url(#candyStickBallV2)" stroke="#572731" strokeWidth="3"/>
          <ellipse cx="68" cy="20" rx="8" ry="4.5" fill="#fce0b3" opacity=".85" transform="rotate(-30 68 20)"/>
        </g>
        <ellipse cx="116" cy="108" rx="10" ry="5" fill="#54232f"/><ellipse cx="116" cy="106" rx="9" ry="4.5" fill="#e9c467"/>
        <path d="M27 132H128" stroke="#c48a69" opacity=".7"/>
      </svg>
    </button>
    <div className={s.instructions}><strong>MOVE THE STICK</strong><span>Drag · Tap · Arrow keys</span></div>
  </div>
}
