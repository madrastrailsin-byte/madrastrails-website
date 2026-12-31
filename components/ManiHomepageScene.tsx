'use client'

import { Suspense, useEffect, useMemo, useRef, useState } from 'react'
import type { RefObject } from 'react'
import { Canvas, useFrame, useLoader } from '@react-three/fiber'
import { useManiResources } from '@/components/useManiResources'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { clone } from 'three/addons/utils/SkeletonUtils.js'
import * as THREE from 'three'

const url = '/models/mani/Mani_Master_38_Animations.glb'
const ZOOM = 44
const SCALE = 1.04832 // 12% larger than V3
const HALF = 59, HEIGHT = 117, FOOT = 15, EDGE = 67
const WALK_YAW = 1.38 // slight three-quarter view so the face remains visible

type Point = { x: number; y: number }
type Rect = { left: number; right: number; top: number; bottom: number; climbable?: boolean }
type Mode = 'walk' | 'act' | 'climb' | 'cross' | 'fall' | 'scroll' | 'poof' | 'carry' | 'drop' | 'dock' | 'entrance'
type Drag = { id: number; offset: Point; point: Point; released: boolean; canDock: boolean }
type Step = { name: string; speed: number; seconds?: number }
const routine: Step[] = [
  { name: 'Big_Wave_Hello', speed: 0, seconds: 2.1 },
  { name: 'Walking_Woman', speed: 49, seconds: 3.5 },
  { name: 'Running', speed: 115, seconds: 2.7 },
  { name: 'Catching_Breath', speed: 0, seconds: 2.0 },
  { name: 'Shrug', speed: 0 },
  { name: 'Groovy_Walk', speed: 26 },
  { name: 'FunnyDancing_01', speed: 0, seconds: 2.6 },
  { name: 'Cautious_Crouch_Walk_Forward', speed: 49, seconds: 2.6 },
  { name: 'Scheming_Hand_Rub', speed: 0, seconds: 2.5 },
  { name: 'Walking', speed: 50, seconds: 3.2 },
  { name: 'Big_Heart_Gesture', speed: 0, seconds: 2.4 },
  { name: 'Stumble_Walk', speed: 42 },
  { name: 'Half_Squat_with_Thumb_Up', speed: 0, seconds: 2.2 },
  { name: 'Clapping_Run', speed: 0, seconds: 2.5 },
  { name: 'Idle', speed: 0, seconds: 2.0 },
]

function collectObstacles(w: number, h: number): Rect[] {
  const result: Rect[] = []
  const visible = (el: Element) => {
    if (el.closest('[data-mani-overlay], script, style, noscript, template, [hidden], nextjs-portal')) return false
    const style = getComputedStyle(el)
    return style.display !== 'none' && style.visibility === 'visible' && Number(style.opacity) > 0.03
  }
  const add = (r: DOMRect | DOMRectReadOnly, pad = 5, media = false, climbable = false) => {
    if (r.width < 2 || r.height < 2 || r.right < 0 || r.bottom < 0 || r.left > w || r.top > h) return
    // Ignore cinematic full-bleed media, not foreground imagery or controls.
    if (media && (r.width * r.height > w * h * 0.43 || (r.width > w * 0.85 && r.height > h * 0.35))) return
    result.push({ left: r.left - pad, right: r.right + pad, top: r.top - pad, bottom: r.bottom + pad, climbable })
  }
  const nodes = document.querySelectorAll('a,button,input,select,textarea,[role="button"],[role="link"],img,svg,video,canvas,iframe,[data-mani-obstacle]')
  nodes.forEach(el => {
    if (!visible(el) || (el instanceof SVGElement && el.ownerSVGElement)) return
    const r = el.getBoundingClientRect()
    const media = /^(img|svg|video|canvas|iframe)$/i.test(el.tagName)
    if (!media && !el.hasAttribute('data-mani-obstacle') && (r.width > w * 0.75 && r.height > 150)) return
    const safeToClimb = !el.closest('a,button,[role="button"],[role="link"],input,select,textarea') && (el.hasAttribute('data-mani-obstacle') || /^(img|svg)$/i.test(el.tagName))
    add(r, 7, media, safeToClimb)
  })
  // Measure actual text lines, rather than treating full-width page containers as walls.
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
  const range = document.createRange()
  const measured = new Set<Element>()
  let node: Node | null
  let count = 0
  while ((node = walker.nextNode()) && count < 900) {
    const el = node.parentElement
    if (!el || !node.textContent?.trim() || !visible(el)) continue
    if (el.closest('svg')) continue
    const r = el.getBoundingClientRect()
    if (r.bottom < 0 || r.top > h || r.right < 0 || r.left > w) continue
    if (!measured.has(el)) { measured.add(el); count++ }
    range.selectNodeContents(node)
    for (const box of Array.from(range.getClientRects())) add(box, 4)
  }
  // Reserve the existing bottom-right Mani companion control.
  result.push({ left: w - 105, right: w, top: h - 105, bottom: h })
  return result
}

function hit(p: Point, rects: Rect[]) {
  return rects.find(r => p.x + HALF > r.left && p.x - HALF < r.right &&
    p.y + FOOT > r.top && p.y - HEIGHT < r.bottom)
}
function free(p: Point, rects: Rect[], w: number, h: number) {
  return p.x >= EDGE && p.x <= w - EDGE && p.y >= HEIGHT + 10 && p.y <= h - 13 && !hit(p, rects)
}
function clearPath(a: Point, b: Point, rects: Rect[], w: number, h: number) {
  const n = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / 8))
  for (let i = 1; i <= n; i++) {
    const t = i / n
    if (!free({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t }, rects, w, h)) return false
  }
  return true
}
function spawn(rects: Rect[], w: number, h: number, near?: Point): Point | null {
  const candidates: Point[] = []
  const floor = h - 38
  for (let y = floor; y >= Math.max(HEIGHT + 10, h * 0.38); y -= 28) {
    for (let x = EDGE + 6; x <= w - EDGE; x += 32) {
      const p = { x, y }
      if (free(p, rects, w, h)) candidates.push(p)
    }
  }
  const target = near ?? { x: w * 0.37, y: floor }
  candidates.sort((a, b) => (Math.abs(a.x-target.x) + Math.abs(a.y-target.y)*2) -
    (Math.abs(b.x-target.x) + Math.abs(b.y-target.y)*2))
  return candidates[0] ?? null
}

// Match the actual illustrated homepage CTA, not the viewport bottom.
function autoLane(w: number, h: number): Point | null {
  const candidates = Array.from(document.querySelectorAll('a,button,img,svg,[data-mani-lane],[class*="baasha" i],[class*="basha" i],[class*="rickshaw" i],[class*="ulle" i],[class*="discoverJourneys" i]'))
    .filter(el => !el.closest('[data-mani-overlay]'))
    .map(el => {
      const signature = [el.getAttribute('aria-label'), el.getAttribute('alt'), el.getAttribute('src'),
        el.getAttribute('href'), el.getAttribute('class'), el.textContent?.slice(0, 150)].join(' ')
      const explicit = el.hasAttribute('data-mani-lane')
      const match = /baasha|basha|rickshaw|ulle[ _-]*po|உள்ளே\s*போ|discover[ _-]*journeys|\/journeys(?:[/?#\s]|$)/i.test(signature)
      if (!explicit && !match) return null
      const r = el.getBoundingClientRect()
      if (r.width < 75 || r.height < 22 || r.width > w * .8 || r.bottom < HEIGHT + 10 || r.top >= h || r.bottom > h + 10) return null
      const art = /baasha|basha|rickshaw|ulle[ _-]*po/i.test(signature) || el.tagName.toLowerCase() === 'img'
      return { r, score: (explicit ? 10000 : 0) + (art ? 1000 : 0) + Math.min(r.width, 700) }
    }).filter((x): x is NonNullable<typeof x> => x !== null)
    .sort((a,b) => b.score - a.score)
  const r = candidates[0]?.r
  return r ? { x: Math.min(w - EDGE, r.right + HALF + 16), y: THREE.MathUtils.clamp(r.bottom - 3, HEIGHT + 10, h - 13) } : null
}
// A manual drop stays near the chosen point, with a short gravitational descent.
// If the user releases over protected content, prefer a nearby clear landing.
function landingSpot(pos: Point, rects: Rect[], w: number, h: number): Point | null {
  const desired = { x: THREE.MathUtils.clamp(pos.x, EDGE, w-EDGE), y: THREE.MathUtils.clamp(pos.y+42, HEIGHT+10, h-13) }
  if (free(pos, rects, w, h)) {
    let landing = { ...pos }
    for (let y = pos.y+2; y <= desired.y; y += 2) {
      const candidate = { x: pos.x, y }
      if (!free(candidate, rects, w, h)) break
      landing = candidate
    }
    return landing
  }
  let best: Point | null = null, cost = Infinity
  for (let dy = -144; dy <= 180; dy += 8) for (let dx = -144; dx <= 144; dx += 8) {
    const candidate = { x: desired.x+dx, y: desired.y+dy }
    if (!free(candidate, rects, w, h)) continue
    const score = Math.hypot(dx,dy) + (candidate.y < pos.y ? 45 : 0)
    if (score < cost) { cost = score; best = candidate }
  }
  return best ?? spawn(rects,w,h,desired)
}

// Find the existing companion trigger in its own marked layout subtree.
// Match the portrait first; fall back to the small bottom-right trigger.
function dockRect(point?: Point): DOMRect | null {
  const host = document.querySelector('[data-mani-dock]')
  const candidates = new Set<Element>()
  document.querySelectorAll('img').forEach(img => {
    const source = (img.getAttribute('src') ?? '') + ' ' + img.src
    if (/mani(?:%2f|\/)mani\.webp/i.test(source)) {
      candidates.add(img.closest('button,[role="button"],a') ?? img)
    }
  })
  if (host) host.querySelectorAll('button,[role="button"],a').forEach(el => candidates.add(el))
  for (const el of candidates) {
    const r = el.getBoundingClientRect()
    const style = getComputedStyle(el)
    if (style.visibility !== 'visible' || style.display === 'none' || Number(style.opacity) < .1 || r.width < 20 || r.height < 20 || r.width > 160 || r.height > 160) continue
    if (r.right < window.innerWidth - 190 || r.bottom < window.innerHeight - 190) continue
    if (!point || (point.x >= r.left - 8 && point.x <= r.right + 8 && point.y >= r.top - 8 && point.y <= r.bottom + 8)) return r
  }
  return null
}

// V12: forgiving portrait docking. Accept either the release pointer or the
// actual posed character overlapping the portrait, rather than the pointer alone.
function dockTarget(point: Point, pos: Point, visual: { left: number; right: number; top: number; bottom: number }): Point | null {
  const r = dockRect(point) ?? dockRect()
  if (!r) return null
  const pad = 22
  const left = r.left-pad, right = r.right+pad, top = r.top-pad, bottom = r.bottom+pad
  const pointerInside = point.x >= left && point.x <= right && point.y >= top && point.y <= bottom
  const overlapX = Math.min(pos.x+visual.right, right)-Math.max(pos.x+visual.left, left)
  const overlapY = Math.min(pos.y+visual.bottom, bottom)-Math.max(pos.y+visual.top, top)
  if (!pointerInside && !(overlapX >= 12 && overlapY >= 12)) return null
  return { x: r.left + r.width / 2, y: r.top + r.height / 2 }
}

// A small side-on rift, anchored near the existing companion portrait.
// Mani emerges from the right and walks left at the same floor height.
const PORTAL_SIZE = 180
const PORTAL_RY = 50 // 100 CSS px tall; Mani's neutral GLB height is ~88 CSS px.
const PORTAL_RX = 13
const PEEK_START = 1.45
const PEEK_HOLD = 2.12
const EXIT_START = 2.80
const ENTRANCE_SPEED = 49
const PORTAL_CLOSE = 5.40
const PORTAL_END = 6.25
function entrancePoint(from: Point, to: Point, t: number): Point {
  return { x: THREE.MathUtils.lerp(from.x, to.x, t), y: from.y }
}
function planEntrance(rects: Rect[], w: number, h: number) {
  const dock = dockRect()
  if (!dock) return null
  const lane = autoLane(w,h)
  const anchorX = Math.min(w-EDGE-22, dock.left+dock.width/2)
  const anchorY = Math.min(h-13, dock.top-FOOT-12)
  const rows = Array.from(new Set([anchorY, anchorY-12, anchorY-24, anchorY-40,
    anchorY-60, anchorY-84, ...(lane && Math.abs(lane.y-anchorY)<130 ? [lane.y] : [])]))
  for (const y of rows) for (const dx of [0,-18,-36,-54,-72,-96,-128]) {
    const portalX = anchorX+dx
    const from = {x:portalX+21,y}
    const to = {x:portalX-60,y}
    if (free(from,rects,w,h) && free(to,rects,w,h) && clearPath(from,to,rects,w,h)) {
      return {from,to,portalX}
    }
  }
  return null
}
function portalNoise(i: number) {
  const n = Math.sin(i * 127.1 + 311.7) * 43758.5453123
  return n - Math.floor(n)
}
function portalEase(a: number, b: number, t: number) {
  const x = Math.max(0, Math.min(1, (t-a)/(b-a)))
  return x*x*(3-2*x)
}
function paintPortal(canvas: HTMLCanvasElement | null, point: Point, time: number, exiting = false) {
  if (!canvas) return
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  const close = exiting ? portalEase(.36,.98,time) : portalEase(PORTAL_CLOSE,PORTAL_END,time)
  const clock = exiting ? time*4.5 : time
  const growth = portalEase(0,.48,clock)*(1-close)
  const energy = portalEase(.43,1.55,clock)
  const trace = portalEase(.04,.86,clock)
  const alive = 1-close
  if (growth < .008) { canvas.style.display='none'; return }
  const dpr = Math.min(window.devicePixelRatio || 1,2)
  const pixels = Math.round(PORTAL_SIZE*dpr)
  if(canvas.width!==pixels || canvas.height!==pixels){canvas.width=pixels;canvas.height=pixels}
  canvas.style.display='block'
  canvas.style.left=`${point.x-PORTAL_SIZE/2}px`
  canvas.style.top=`${point.y-PORTAL_SIZE/2}px`
  ctx.setTransform(dpr,0,0,dpr,0,0)
  ctx.clearRect(0,0,PORTAL_SIZE,PORTAL_SIZE)
  ctx.save()
  ctx.translate(PORTAL_SIZE/2,PORTAL_SIZE/2)
  const scale = exiting ? .65 : 1
  const ry=PORTAL_RY*growth*scale
  const rx=Math.max(.5,PORTAL_RX*growth*(.58+.42*energy)*scale*(1-.45*close))
  const tau=Math.PI*2
  const turn=clock*4.7
  // Trace one slender hot filament, with its brightest point moving around the edge.
  const end=-Math.PI/2+tau*trace
  ctx.globalAlpha=alive*.95
  ctx.shadowColor='#ff912b';ctx.shadowBlur=4+energy*5
  ctx.strokeStyle='#ffd18b';ctx.lineWidth=.65+energy*.30
  ctx.beginPath();ctx.ellipse(0,0,rx,ry,0,-Math.PI/2,end);ctx.stroke()
  if(trace<.999){
    const x=Math.cos(end)*rx,y=Math.sin(end)*ry
    const tip=ctx.createRadialGradient(x,y,0,x,y,5)
    tip.addColorStop(0,'#fff9d9');tip.addColorStop(.22,'#ffd073');tip.addColorStop(1,'rgba(255,115,16,0)')
    ctx.globalAlpha=alive;ctx.fillStyle=tip;ctx.shadowBlur=0;ctx.fillRect(x-5,y-5,10,10)
  }
  // Build a braided, turbulent edge, rather than a stack of perfect circles.
  // Each strand orbits and changes its radius, width and phase independently.
  ctx.globalCompositeOperation='lighter';ctx.lineCap='round';ctx.lineJoin='round'
  if(energy>.001){
    const filament = (a:number,phase:number,spread:number) => {
      const wave = (Math.sin(a*5+phase+clock*7)*.55+Math.sin(a*11-phase*1.7-clock*9)*.25+Math.sin(a*2+phase*2-clock*3)*.35)*spread
      return {x:Math.cos(a)*(rx+wave),y:Math.sin(a)*(ry+wave*.85)}
    }
    // Broad amber edge haze, not an opaque portal interior.
    ctx.shadowColor='#ff610d';ctx.shadowBlur=10
    ctx.globalAlpha=.18*energy*alive;ctx.lineWidth=5.5*energy+.6;ctx.strokeStyle='#e66b19'
    ctx.beginPath();ctx.ellipse(0,0,rx,ry,0,0,tau);ctx.stroke()
    const strands=22
    for(let i=0;i<strands;i++){
      const seed=portalNoise(i+40), phase=seed*tau
      const born=portalEase(.42+seed*.63,.92+seed*.63,clock)
      const length=(.55+portalNoise(i+71)*2.8)*(.65+.35*energy)
      const a0=phase+turn*(.8+seed*.55)*(i%4===0?-.75:1)
      const spread=(1.3+portalNoise(i+84)*4.3)*energy*scale
      const alpha=born*energy*alive*(.23+.58*portalNoise(i+116))
      if(alpha<.005)continue
      ctx.globalAlpha=alpha;ctx.shadowBlur=i%4===0?6:2.5
      ctx.strokeStyle=i%5===0?'#fff7d2':i%3===0?'#ffd175':'#ff8d2c'
      ctx.lineWidth=(.45+portalNoise(i+135)*1.05)*(.65+.35*energy)
      ctx.beginPath()
      const steps=Math.ceil(length*18)
      for(let k=0;k<=steps;k++){
        const a=a0+length*k/steps
        const pt=filament(a,phase,spread)
        if(k===0)ctx.moveTo(pt.x,pt.y);else ctx.lineTo(pt.x,pt.y)
      }
      ctx.stroke()
    }
    // A few bright fast-moving knots travel along the strands.
    ctx.shadowColor='#ffb24e';ctx.shadowBlur=7
    for(let i=0;i<5;i++){
      const a=turn*(1+i*.06)+i*1.91
      const pt=filament(a,i,2.4*energy)
      ctx.globalAlpha=energy*alive*(.45+.22*Math.sin(clock*10+i))
      ctx.strokeStyle='#fff4cb';ctx.lineWidth=1.35
      ctx.beginPath();ctx.moveTo(pt.x,pt.y)
      const trail=filament(a-.16,i,2.4*energy);ctx.lineTo(trail.x,trail.y);ctx.stroke()
    }
  }
  // Hot fragments fly tangent to the ellipse, then curve down and cool.
  ctx.shadowColor='#ff7c20';ctx.shadowBlur=2.5
  for(let i=0;i<112;i++){
    const seed=portalNoise(i+202)
    const born=portalEase(.55+seed*.75,1.02+seed*.75,clock)
    const phase=(clock*(1.1+portalNoise(i+400)*2.1)+seed)%1
    const age=phase*(.18+portalNoise(i+348)*.36)
    const a=portalNoise(i+23)*tau+turn-age*4.7
    const tx=-rx*Math.sin(a),ty=ry*Math.cos(a),norm=Math.max(.01,Math.hypot(tx,ty))
    const speed=18+portalNoise(i+610)*72
    const scatter=9+portalNoise(i+701)*32
    const vx=tx/norm*speed+Math.cos(a)*scatter
    const vy=ty/norm*speed+Math.sin(a)*scatter
    const x=Math.cos(a)*rx+vx*age,y=Math.sin(a)*ry+vy*age+45*age*age
    const alpha=born*alive*(1-phase)**1.4*(.3+.7*portalNoise(i+811))
    if(alpha<.008)continue
    const tail=.025+portalNoise(i+941)*.07
    const px=x-vx*tail,py=y-(vy+90*age)*tail
    ctx.globalAlpha=alpha
    const streak=ctx.createLinearGradient(px,py,x,y)
    streak.addColorStop(0,'rgba(255,80,5,0)');streak.addColorStop(.65,'#ff9c36');streak.addColorStop(1,'#fff1bf')
    ctx.strokeStyle=streak;ctx.lineWidth=.45+portalNoise(i+441)*.8
    ctx.beginPath();ctx.moveTo(px,py);ctx.lineTo(x,y);ctx.stroke()
  }
  ctx.restore()
}

function applyPortalClip(material: THREE.Material, plane: THREE.Plane | null) {
  material.clippingPlanes = plane ? [plane] : null
  material.needsUpdate = true
}

function ManiActor({ onFinish, onDock, grabRef, portalRef, entranceAt }: {
  onFinish: () => void; onDock: () => void;
  grabRef: RefObject<HTMLDivElement | null>; portalRef: RefObject<HTMLCanvasElement | null>; entranceAt: number;
}) {
  const { scene, animations } = useLoader(GLTFLoader, url)
  const model = useMemo(() => {
    const object = clone(scene)
    const copied = new Map<THREE.Material, THREE.Material>()
    const copyMaterial = (m: THREE.Material) => {
      let next = copied.get(m)
      if (!next) { next = m.clone(); copied.set(m,next) }
      return next
    }
    object.traverse(child => {
      if (child instanceof THREE.Mesh) {
        child.frustumCulled = false; child.raycast = () => {}
        child.material = Array.isArray(child.material) ? child.material.map(copyMaterial) : copyMaterial(child.material)
      }
    })
    return object
  }, [scene])
  useManiResources(model)

  // Clip only this mascot while it crosses the portal plane, not the globe or UI.
  const portalPlane = useRef(new THREE.Plane(new THREE.Vector3(-1,0,0),0))
  const portalMaterials = useMemo(() => {
    const materials = new Set<THREE.Material>()
    model.traverse(child => {
      if (child instanceof THREE.Mesh) {
        for (const material of Array.isArray(child.material) ? child.material : [child.material]) materials.add(material)
      }
    })
    return Array.from(materials)
  },[model])
  const clipActive = useRef(false)
  const setPortalClip = (enabled: boolean) => {
    if (clipActive.current === enabled) return
    clipActive.current=enabled
    for(const material of portalMaterials) {
      applyPortalClip(material, enabled ? portalPlane.current : null)
    }
  }
  const clips = useMemo(() => animations.map(original => {
    const clip = original.clone()
    for (const track of clip.tracks) {
      if (!/hips.*\.position$/i.test(track.name) || track.getValueSize() !== 3) continue
      const x = track.values[0], z = track.values[2]
      const locomotion = routine.some(step => step.name === clip.name && step.speed > 0)
      const dx = track.values[track.values.length - 3] - x
      const dz = track.values[track.values.length - 1] - z
      const first = track.times[0], span = track.times[track.times.length - 1] - first
      for (let i = 0; i < track.values.length; i += 3) {
        // Remove net travel from moving clips, preserving local hip sway and stride.
        // The controller supplies screen travel at the measured gait speed.
        const t = span > 0 ? (track.times[i / 3] - first) / span : 0
        if (locomotion) {
          track.values[i] -= dx * t
          track.values[i+2] -= dz * t
        } else {
          track.values[i] = x + THREE.MathUtils.clamp(track.values[i] - x, -0.12, 0.12)
          track.values[i+2] = z + THREE.MathUtils.clamp(track.values[i+2] - z, -0.12, 0.12)
        }
      }
    }
    return clip
  }).concat([
    // Reuse the existing motion library; these are cropped poses, not new Meshy generations.
    ...[
      { source: 'Angry_To_Tantrum_Sit', name: 'Mani_Carry_Protest', from: 69, to: 177, lockY: true },
      { source: 'Jump_with_Arms_Open', name: 'Mani_Airborne', from: 48, to: 64, lockY: true },
      { source: 'Jump_with_Arms_Open', name: 'Mani_Landing', from: 64, to: 95, lockY: false },
    ].flatMap(spec => {
      const original = animations.find(a => a.name === spec.source)
      if (!original) return []
      const clip = THREE.AnimationUtils.subclip(original, spec.name, spec.from, spec.to, 30)
      for (const track of clip.tracks) {
        if (!/hips.*\.position$/i.test(track.name) || track.getValueSize() !== 3) continue
        for (let i = 0; i < track.values.length; i += 3) {
          track.values[i] = 0; track.values[i+2] = .052
          if (spec.lockY) track.values[i+1] = .727
        }
      }
      return [clip]
    }),
  ]), [animations])
  const actor = useRef<THREE.Group>(null)
  const contactShadow = useRef<THREE.Mesh>(null)
  const mixer = useMemo(() => new THREE.AnimationMixer(model), [model])
  const scrollAt = useRef(-Infinity)
  const drag = useRef<Drag | null>(null)
  const drop = useRef<{ from: Point; to: Point; time: number; duration: number } | null>(null)
  const visual = useRef({ left: -28, right: 28, top: -78, bottom: 6, last: -Infinity })
  const box = useMemo(() => new THREE.Box3(), [])
  const docking = useRef<{ from: Point; to: Point; time: number } | null>(null)
  const entrance = useRef<{ from: Point; to: Point; portalX: number; time: number } | null>(null)
  const entranceRetry = useRef(-Infinity)
  const dirty = useRef(true)
  const bounds = useRef<Rect[]>([])
  const p = useRef({ pos: null as Point | null, mode: 'act' as Mode, age: 0,
    lastScan: -Infinity, index: -1, remaining: 0, direction: 1, speed: 0,
    action: null as THREE.AnimationAction | null, wasScrolling: false,
    target: null as Point | null, crossEnd: null as Point | null, lastClimb: -Infinity, lastReaction: -Infinity, reactions: 0,
    poofAge: 0, finished: false, hidden: false, landY: 0, reliefPending: false })

  useEffect(() => {
    const scroll = () => {
      scrollAt.current = performance.now(); dirty.current = true
    }
    const resize = () => { dirty.current = true }
    window.addEventListener('scroll', scroll, { passive: true, capture: true })
    window.addEventListener('resize', resize, { passive: true })
    const handle = grabRef.current
    const down = (e: PointerEvent) => {
      const pos = p.current.pos
      if (e.button !== 0 || !pos || !actor.current?.visible || p.current.mode === 'dock' || p.current.mode === 'poof' || p.current.mode === 'entrance' || drag.current) return
      e.preventDefault(); e.stopPropagation()
      drag.current = { id: e.pointerId, offset: { x: pos.x-e.clientX, y: pos.y-e.clientY }, point: { x: e.clientX, y: e.clientY }, released: false, canDock: false }
      drop.current = null
      try { handle?.setPointerCapture(e.pointerId) } catch { /* Window listeners still track the drag. */ }
    }
    const dragMove = (e: PointerEvent) => {
      if (drag.current?.id !== e.pointerId) return
      drag.current.point = { x: e.clientX, y: e.clientY }
      if (!drag.current.released) e.preventDefault()
    }
    const up = (e: PointerEvent) => {
      const current = drag.current
      if (!current || current.id !== e.pointerId || current.released) return
      if (e.type === 'pointerup') {
        current.point = { x: e.clientX, y: e.clientY }; current.canDock = true
        e.preventDefault()
      }
      current.released = true
      if (handle?.hasPointerCapture(e.pointerId)) handle.releasePointerCapture(e.pointerId)
    }
    const cancelDrag = () => { if (drag.current) drag.current.released = true }
    handle?.addEventListener('pointerdown', down)
    // Track release across the whole viewport, including the chatbot button.
    // Losing pointer capture alone must not prematurely cancel a valid drop.
    window.addEventListener('pointermove', dragMove, { capture: true, passive: false })
    window.addEventListener('pointerup', up, { capture: true, passive: false })
    window.addEventListener('pointercancel', up, true)
    window.addEventListener('blur', cancelDrag)
    return () => {
      window.removeEventListener('scroll', scroll, true)
      window.removeEventListener('resize', resize)
      handle?.removeEventListener('pointerdown', down)
      window.removeEventListener('pointermove', dragMove, true)
      window.removeEventListener('pointerup', up, true)
      window.removeEventListener('pointercancel', up, true)
      window.removeEventListener('blur', cancelDrag)
      drag.current = null; drop.current = null
      mixer.stopAllAction()
    }
  }, [mixer, grabRef])

  useFrame(({ size }, delta) => {
    const group = actor.current
    const shadow = contactShadow.current
    if (shadow) shadow.visible = false
    const state = p.current
    const portal = portalRef.current
    if (portal) portal.style.display = 'none'
    if (!group || state.finished) return
    if (state.mode !== 'entrance') { setPortalClip(false); group.rotation.z = 0 }
    const dt = Math.min(delta, 0.05)
    const w = size.width, h = size.height
    if (w < EDGE * 2 || h < HEIGHT + 30) return
    const now = performance.now()
    const scrolling = now - scrollAt.current < 200
    const handle = grabRef.current
    const hideHandle = () => {
      if (handle) { handle.hidden = true; handle.style.pointerEvents = 'none' }
    }
    if (!state.pos && now < entranceAt) { group.visible = false; hideHandle(); return }
    state.age += dt
    const play = (name: string, repeat = false) => {
      const clip = clips.find(c => c.name === name) ?? clips.find(c => c.name === 'Idle')
      if (!clip) return 1
      const next = mixer.clipAction(clip)
      const previous = state.action
      if (previous && previous !== next) previous.fadeOut(0.18)
      next.reset().setEffectiveWeight(1).setEffectiveTimeScale(1)
      next.setLoop(repeat ? THREE.LoopRepeat : THREE.LoopOnce, repeat ? Infinity : 1)
      next.clampWhenFinished = true
      if (previous && previous !== next) next.fadeIn(0.18)
      next.play()
      state.action = next
      return clip.duration
    }
    const startNext = () => {
      state.index = (state.index + 1) % routine.length
      const step = routine[state.index]
      const duration = play(step.name, step.speed > 0)
      state.speed = step.speed
      state.remaining = step.seconds ?? duration
      state.mode = step.speed > 0 ? 'walk' : 'act'
    }
    const startAct = (name: string, seconds?: number) => {
      const duration = play(name)
      state.mode = 'act'; state.speed = 0
      state.remaining = seconds ?? duration
    }
    if (state.mode === 'poof') {
      group.visible = false
      hideHandle()
      state.poofAge += dt
      paintPortal(portal, state.pos!, state.poofAge + .24, true)
      if (state.poofAge >= .78) { state.finished = true; onFinish() }
      return
    }
    if (state.mode === 'dock' && docking.current) {
      const flight = docking.current
      flight.time += dt
      const t = THREE.MathUtils.clamp(flight.time / .24, 0, 1)
      const ease = t * t * (3 - 2 * t)
      paintPortal(portal, flight.to, flight.time, true)
      const x = THREE.MathUtils.lerp(flight.from.x, flight.to.x, ease)
      const y = THREE.MathUtils.lerp(flight.from.y, flight.to.y, ease)
      group.position.set((x-w/2)/ZOOM, (h/2-y)/ZOOM, 0)
      group.scale.setScalar(SCALE * (1-ease))
      group.visible = true
      hideHandle()
      mixer.update(dt)
      if (t === 1) {
        group.visible = false; docking.current = null
        state.mode = 'poof'; state.poofAge = 0
        state.pos = { ...flight.to }
      }
      return
    }
    // During page scrolling, hide rather than perform an airborne/balance loop.
    // A deliberate grab or drop still takes priority over the scroll gesture.
    if (scrolling && !drag.current && state.mode !== 'drop') {
      group.visible = false; hideHandle(); state.wasScrolling = true
      if (state.mode === 'entrance') { entrance.current = null; state.pos = null; state.mode = 'act'; setPortalClip(false) }
      return
    }
    if (!scrolling && state.wasScrolling && !drag.current && state.mode !== 'drop') {
      state.wasScrolling = false; dirty.current = true
      state.target = null; state.crossEnd = null
      if (state.pos) startAct('Idle', .9)
    }
    // Recalculate with current layout during scrolling, and regularly for moving UI.
    if ((dirty.current && now - state.lastScan >= 90) || now - state.lastScan >= (scrolling ? 120 : 240)) {
      bounds.current = collectObstacles(w, h)
      state.lastScan = now; dirty.current = false
    }
    const rects = bounds.current
    if (!state.pos) {
      if (now - entranceRetry.current < 240) { group.visible = false; hideHandle(); return }
      entranceRetry.current = now
      const plan = planEntrance(rects, w, h)
      if (!plan) { group.visible = false; hideHandle(); return }
      entrance.current = { ...plan, time: 0 }
      state.pos = { ...plan.from }
      state.direction = -1
      state.mode = 'entrance'; state.speed = 0
      group.scale.setScalar(SCALE)
      group.rotation.y = -.40
      group.rotation.z = 0
      play('Idle', true)
    }
    if (state.mode === 'entrance' && entrance.current) {
      const flight = entrance.current
      const previous = flight.time
      flight.time += dt
      const time = flight.time
      const peek = portalEase(PEEK_START,PEEK_HOLD,time)
      const peekPoint = { x: flight.portalX+14, y: flight.from.y }
      const duration = (peekPoint.x-flight.to.x)/ENTRANCE_SPEED
      const t = THREE.MathUtils.clamp((time-EXIT_START)/duration,0,1)
      const poseAt = EXIT_START+duration
      const pos = time<EXIT_START
        ? entrancePoint(flight.from,peekPoint,peek)
        : entrancePoint(peekPoint,flight.to,t)
      if (!free(pos,rects,w,h)) {
        entrance.current=null;state.pos=null;state.mode='act'
        setPortalClip(false);group.rotation.z=0;group.visible=false;hideHandle();return
      }
      paintPortal(portal,{x:flight.portalX,y:flight.from.y-PORTAL_RY},time)
      // Stay behind the plane until it has fully formed. Lean out head-first,
      // pause to peek, then use the existing grounded crouch-walk to cross.
      if(previous<EXIT_START && time>=EXIT_START) play('Cautious_Crouch_Walk_Forward',true)
      if(previous<poseAt && time>=poseAt) play('Half_Squat_with_Thumb_Up')
      const straighten = portalEase(EXIT_START,EXIT_START+.42,time)
      const facing = time<EXIT_START ? -.40 : t<1 ? THREE.MathUtils.lerp(-.40,-WALK_YAW,straighten) : 0
      group.rotation.z = .28*peek*(1-straighten)
      group.rotation.y = THREE.MathUtils.damp(group.rotation.y,facing,12,dt)
      // Three.js discards the negative half-space: only the left side is visible.
      portalPlane.current.constant=(flight.portalX-w/2)/ZOOM
      setPortalClip(t<1)
      group.position.set((pos.x-w/2)/ZOOM,(h/2-pos.y)/ZOOM,0)
      group.visible=time>=PEEK_START
      hideHandle();mixer.update(dt)
      if(shadow && group.visible && t>.60){
        shadow.position.set(group.position.x,group.position.y-.025,-.6)
        shadow.visible=true
      }
      // The portal stays open while Mani strikes the pose, then collapses.
      if(time>=PORTAL_END){
        state.pos={...flight.to};entrance.current=null;setPortalClip(false);group.rotation.z=0
        state.index=-1;state.mode='act';state.speed=0
        state.remaining=Math.max(.2,(state.action?.getClip().duration ?? 3.7)-(time-poseAt))
      }
      return
    }
    let pos = state.pos
    // Manual carrying is allowed to pass across content; autonomous movement never does.
    const held = drag.current
    if (held) {
      if (state.mode !== 'carry') {
        state.mode = 'carry'; state.speed = 0; state.target = null; state.crossEnd = null; state.reliefPending = false
        state.hidden = false; state.remaining = 0
        play('Mani_Carry_Protest', true)
      }
      pos.x = THREE.MathUtils.clamp(held.point.x + held.offset.x, EDGE, w-EDGE)
      pos.y = THREE.MathUtils.clamp(held.point.y + held.offset.y, HEIGHT+10, h-13)
      if (held.released) {
        drag.current = null
        const dock = held.canDock ? dockTarget(held.point, pos, visual.current) : null
        if (dock) {
          docking.current = { from: { ...pos }, to: dock, time: 0 }
          state.mode = 'dock'; onDock(); hideHandle()
          return
        }
        const target = landingSpot(pos, rects, w, h)
        if (target) {
          const distance = Math.hypot(target.x-pos.x, target.y-pos.y)
          drop.current = { from: { ...pos }, to: target, time: 0, duration: THREE.MathUtils.clamp(Math.sqrt(distance/450)*1.4, .24, .85) }
          state.mode = 'drop'; play('Mani_Airborne', true)
        } else { startAct('Shrug', 1.2) }
      }
    }
    if (state.mode === 'drop' && drop.current) {
      const flight = drop.current
      flight.time += dt
      const t = Math.min(1, flight.time / flight.duration)
      pos.x = THREE.MathUtils.lerp(flight.from.x, flight.to.x, t)
      pos.y = THREE.MathUtils.lerp(flight.from.y, flight.to.y, t*t)
      if (t === 1) {
        drop.current = null
        startAct('Mani_Landing', 1.0); state.reliefPending = true
        state.wasScrolling = scrolling
      }
    }
    const manual = state.mode === 'carry' || state.mode === 'drop'
    if (!manual && !free(pos, rects, w, h)) {
      // Content can move into Mani during scrolling or responsive layout shifts.
      // Never render him visibly intersecting it; relocate only while hidden.
      group.visible = false
      hideHandle()
      if (!state.hidden) { state.hidden = true; return }
      const replacement = spawn(rects, w, h, pos)
      if (!replacement) return
      state.pos = replacement; pos = replacement
      state.target = null; state.crossEnd = null
      if (!scrolling) startAct('Confused_Scratch', 1.5)
      else { state.mode = 'scroll'; state.wasScrolling = false }
    }
    state.hidden = false
    if (!manual && scrolling) {
      group.visible = false; hideHandle(); state.wasScrolling = true
      return
    }
    // Hover never pauses animation or autonomous movement.
    if (!scrolling && !manual) {
      if (state.mode === 'fall') {
        if (!state.target) state.target = { x: pos.x, y: pos.y }
        const candidate = { x: pos.x, y: Math.min(state.target.y, pos.y + 165 * dt) }
        if (clearPath(pos, candidate, rects, w, h)) state.pos = pos = candidate
        else state.target.y = pos.y
        if (Math.abs(pos.y - state.target.y) < 1) {
          state.target = null; startAct('Half_Squat_with_Thumb_Up', 1.4)
        }
      } else if (state.mode === 'climb' || state.mode === 'cross') {
        const target = state.target
        if (!target) { startAct('Shrug') }
        else {
          const distance = Math.hypot(target.x - pos.x, target.y - pos.y)
          const t = Math.min(1, (state.mode === 'climb' ? 53 : 48) * dt / Math.max(distance, 0.001))
          const candidate = { x: pos.x + (target.x-pos.x)*t, y: pos.y + (target.y-pos.y)*t }
          if (!clearPath(pos, candidate, rects, w, h)) {
            state.direction *= -1; state.target = null; state.crossEnd = null; startAct('Shrug')
          } else {
            state.pos = pos = candidate
            if (distance < 1 || t === 1) {
              if (state.mode === 'climb' && state.crossEnd) {
                state.mode = 'cross'; state.target = state.crossEnd; play('Cautious_Crouch_Walk_Forward', true)
              } else {
                state.target = null; state.crossEnd = null; state.mode = 'fall'; play('Jump_with_Arms_Open')
                let y = pos.y
                for (let v = y + 4; v <= h - 38; v += 4) {
                  if (!clearPath(pos, { x: pos.x, y: v }, rects, w, h)) break
                  y = v
                }
                state.target = { x: pos.x, y }
              }
            }
          }
        }
      } else {
        state.remaining -= dt
        if (state.remaining <= 0) {
          if (state.reliefPending) { state.reliefPending = false; startAct('Half_Squat_with_Thumb_Up', 2.8) }
          else startNext()
        }
        if (state.mode === 'walk' && Math.abs(group.rotation.y - state.direction * WALK_YAW) < 0.18) {
          // Turn first; never translate while still facing the wrong way.
          const weight = state.action?.getEffectiveWeight() ?? 0
          const candidate = { x: pos.x + state.direction * state.speed * Math.min(1, weight) * dt, y: pos.y }
          if (clearPath(pos, candidate, rects, w, h)) {
            state.pos = pos = candidate
            const ahead = { x: pos.x + state.direction * 28, y: pos.y }
            if (state.age - state.lastReaction > 7 && hit(ahead, rects)) {
              state.lastReaction = state.age
              const gestures = ['Big_Wave_Hello', 'Scheming_Hand_Rub', 'Half_Squat_with_Thumb_Up']
              startAct(gestures[state.reactions++ % gestures.length], 1.5)
            }
          } else {
            const obstacle = hit(candidate, rects)
            // Only climb a suitably sized, isolated obstacle when both the ascent
            // and the entire top route are clear. Otherwise stop and turn around.
            let climbed = false
            if (obstacle?.climbable && state.age - state.lastClimb > 9 && obstacle.right - obstacle.left >= 55 &&
              obstacle.right - obstacle.left <= 240 && pos.y - obstacle.top >= 26 && pos.y - obstacle.top <= 135) {
              const top = obstacle.top - FOOT - 2
              const ascent = { x: pos.x, y: top }
              const far = { x: state.direction > 0 ? obstacle.right + HALF + 5 : obstacle.left - HALF - 5, y: top }
              if (clearPath(pos, ascent, rects, w, h) && clearPath(ascent, far, rects, w, h)) {
                state.mode = 'climb'; state.target = ascent; state.crossEnd = far; state.lastClimb = state.age
                play('Climb_Up_Rope', true); climbed = true
              }
            }
            if (!climbed) {
              state.direction *= -1
              const reactions = ['Look_Around_Dumbfounded', 'Finger_Wag_No', 'Confused_Scratch', 'Shrug', 'Scheming_Hand_Rub']
              const reaction = obstacle ? reactions[state.reactions++ % reactions.length] : 'Shrug'
              state.lastReaction = state.age
              startAct(reaction, 1.7)
            }
          }
        }
      }
    }
    const moving = state.mode === 'walk' || state.mode === 'cross' || state.mode === 'climb'
    const yaw = state.mode === 'climb' ? state.direction * Math.PI / 2 : moving ? state.direction * WALK_YAW : 0
    group.rotation.y = THREE.MathUtils.damp(group.rotation.y, yaw, 12, dt)
    group.position.set((pos.x - w / 2) / ZOOM, (h / 2 - pos.y) / ZOOM, 0)
    group.visible = manual || free(pos, rects, w, h)
    if (shadow && group.visible && !manual && state.mode !== 'climb' && state.mode !== 'fall') {
      // A soft, local grounding cue; does not add a light or shadow to the page itself.
      shadow.position.set(group.position.x, group.position.y - 0.025, -0.6)
      shadow.visible = true
    }
    mixer.update(dt)
    if (!group.visible) { hideHandle(); return }
    // Sample the real posed mesh bounds periodically, rather than sizing controls
    // from the much larger collision padding. The offsets follow every frame.
    group.updateWorldMatrix(true, true)
    const v = visual.current
    if (now-v.last > 140) {
      box.setFromObject(group, true)
      if (!box.isEmpty() && Number.isFinite(box.min.x)) {
        v.left = (box.min.x-group.position.x)*ZOOM
        v.right = (box.max.x-group.position.x)*ZOOM
        v.top = -(box.max.y-group.position.y)*ZOOM
        v.bottom = -(box.min.y-group.position.y)*ZOOM
      }
      v.last = now
    }
    const left = pos.x+v.left, right = pos.x+v.right, top = pos.y+v.top, bottom = pos.y+v.bottom
    if (handle) {
      handle.hidden = false
      handle.style.left = `${left-3}px`; handle.style.top = `${top-3}px`
      handle.style.width = `${Math.max(24,right-left+6)}px`; handle.style.height = `${Math.max(24,bottom-top+6)}px`
      handle.style.pointerEvents = state.mode === 'drop' ? 'none' : 'auto'
      handle.style.cursor = state.mode === 'carry' ? 'grabbing' : 'grab'
    }
  })
  return <>
    <mesh ref={contactShadow} visible={false} renderOrder={-1} raycast={() => {}}>
      <planeGeometry args={[1.42, 0.23]} />
      <shaderMaterial transparent depthWrite={false} toneMapped={false}
        vertexShader={`varying vec2 vUv; void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}`}
        fragmentShader={`varying vec2 vUv; void main(){float r=length((vUv-0.5)*2.0);float a=(1.0-smoothstep(0.0,1.0,r))*0.48;gl_FragColor=vec4(0.015,0.035,0.04,a);}`} />
    </mesh>
    <group ref={actor} scale={SCALE} visible={false} dispose={null}><primitive object={model} /></group>
  </>
}

export default function ManiHomepageScene({ onFinish, onDock }: { onFinish: () => void; onDock: () => void }) {
  const [entranceAt] = useState(() => performance.now() + 2500)
  const grabRef = useRef<HTMLDivElement>(null)
  const portalRef = useRef<HTMLCanvasElement>(null)
  return <>
    <canvas ref={portalRef} data-mani-overlay aria-hidden="true" style={{ position: 'absolute',
      width: PORTAL_SIZE, height: PORTAL_SIZE, display: 'none', pointerEvents: 'none', zIndex: 0 }} />
    <Canvas orthographic camera={{ position: [0, 0, 8], zoom: ZOOM, near: 0.1, far: 50 }}
      dpr={[1, 2]} gl={{ alpha: true, antialias: true }} onCreated={({ gl }) => { gl.localClippingEnabled = true }} style={{ pointerEvents: 'none', zIndex: 1 }} aria-hidden="true">
      <hemisphereLight args={['#eaf5f7', '#534332', 1.35]} />
      <directionalLight position={[3, 5, 6]} intensity={2.2} color="#fff1dd" />
      <directionalLight position={[-4, 2, 3]} intensity={0.85} color="#d4e8f0" />
      <directionalLight position={[1, 4, -4]} intensity={1.2} color="#ffe1a9" />
      <Suspense fallback={null}><ManiActor onFinish={onFinish} onDock={onDock} grabRef={grabRef} portalRef={portalRef} entranceAt={entranceAt} /></Suspense>
    </Canvas>
    <div ref={grabRef} hidden data-mani-overlay aria-hidden="true"
      style={{ position: 'absolute', zIndex: 2, touchAction: 'none', pointerEvents: 'none', cursor: 'grab', userSelect: 'none', background: 'transparent' }} />

  </>
}
