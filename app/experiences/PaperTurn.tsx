'use client'

import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { usePresence, usePresenceData, useReducedMotion } from 'framer-motion'
import s from './Postcard.module.css'

export const letters = [
  [
    'Bologna',
    'Italy',
    'We followed the smell of warm bread into the market. The pasta maker let me try folding tortellini. Mine were twice the size of hers.',
  ],
  [
    'Baa Atoll',
    'Maldives',
    'The tide came right up to the steps this morning. I took my coffee outside and watched a ray slip under the jetty.',
  ],
  [
    'Annapurna',
    'Nepal',
    'We reached the ridge before sunrise. For a minute just the peaks were pink. Then the light found us, too.',
  ],
  [
    'Kyoto',
    'Japan',
    'At the weaving studio the shuttle kept time like a little wooden clock. I can still hear it in the quiet streets.',
  ],
  [
    'Paris',
    'France',
    'We bought two peaches and ate them on the river wall. The last boat went by with every window lit.',
  ],
  [
    'Ubud',
    'Indonesia',
    'The rice terraces were still wet from the rain. We left our shoes at the door and sat listening to the water.',
  ],
  [
    'Singapore',
    'Singapore',
    'We counted the lights in the gardens until we lost track. On the way back, the children tried to draw the tallest tree.',
  ],
  [
    'Amboseli',
    'Kenya',
    'We waited by the water until the herd came through. The smallest calf walked so close to its mother that their shadows made one shape.',
  ],
] as const

type Props = {
  settle: boolean
  index: number
  image: string
  edge: string
  children: ReactNode
  reading: boolean
  close: () => void
}

function drawLetter(
  canvas: HTMLCanvasElement,
  index: number,
  stamp: HTMLImageElement,
  edge: HTMLImageElement,
) {
  const [town, country, note] = letters[index]
  const w = canvas.width,
    h = canvas.height,
    ctx = canvas.getContext('2d')!
  const small = w < h
  const unit = w / 1000
  ctx.save()
  ctx.scale(unit, unit)
  const H = h / unit
  const paper = ctx.createRadialGradient(
    480,
    H * 0.5,
    40,
    500,
    H * 0.5,
    H * 0.75 + 230,
  )
  paper.addColorStop(0, '#fff9e9')
  paper.addColorStop(0.74, '#f2e7cc')
  paper.addColorStop(1, '#d4bc94')
  ctx.fillStyle = paper
  ctx.fillRect(0, 0, 1000, H)
  // Fine paper fibres, stable across frames.
  for (let j = 0; j < 26000; j++) {
    ctx.fillStyle = j % 2 ? '#805f3212' : '#fffefa66'
    ctx.fillRect(
      (j * 17.367) % 1000,
      ((j * j * 0.0361) % 1) * H,
      1 + (j % 4),
      0.75,
    )
  }
  const styles = getComputedStyle(canvas)
  const script = styles.getPropertyValue('--font-signature').trim() || 'cursive'
  ctx.strokeStyle = '#a2845880'
  ctx.lineWidth = 1.4
  ctx.beginPath()
  if (!small) {
    ctx.moveTo(515, 55)
    ctx.lineTo(515, H - 45)
  }
  const ax = small ? 90 : 565,
    ay = small ? H - 385 : H - 175
  for (let k = 0; k < 3; k++) {
    ctx.moveTo(ax, ay + k * (small ? 95 : 52))
    ctx.lineTo(small ? 900 : 940, ay + k * (small ? 95 : 52))
  }
  ctx.stroke()
  ctx.fillStyle = '#875c33'
  ctx.font = (small ? 32 : 17) + 'px Georgia'
  ctx.letterSpacing = '4px'
  ctx.fillText('C A R T E   P O S T A L E', small ? 75 : 54, small ? 112 : 62)
  ctx.letterSpacing = '0px'
  ctx.fillStyle = '#174949'
  ctx.font = (small ? 54 : 29) + 'px ' + script
  ctx.fillText(town + ',', small ? 75 : 52, small ? 300 : 128)
  ctx.font = (small ? 45 : 24) + 'px ' + script
  let y = small ? 380 : 174,
    line = ''
  for (const word of note.split(' ')) {
    if (ctx.measureText(line + word).width > (small ? 820 : 403)) {
      ctx.fillText(line, small ? 75 : 52, y)
      line = ''
      y += small ? 66 : 36
    }
    line += word + ' '
  }
  ctx.fillText(line, small ? 75 : 52, y)
  ctx.fillText('A friend back home', ax + 12, ay - 12)
  ctx.fillText('MadrasTrails', ax + 12, ay + (small ? 82 : 42))
  ctx.fillText('Chennai, India', ax + 12, ay + (small ? 177 : 94))
  ctx.save()
  ctx.translate(small ? 155 : 110, small ? H - 600 : H - 66)
  ctx.rotate(-0.045)
  ctx.font = (small ? 53 : 29) + 'px ' + script
  ctx.fillText('Wish you were here.', 0, 0)
  ctx.restore()
  if (stamp.naturalWidth && edge.naturalWidth) {
    const temp = document.createElement('canvas')
    temp.width = stamp.naturalWidth
    temp.height = stamp.naturalHeight
    const pen = temp.getContext('2d')!
    pen.drawImage(stamp, 0, 0)
    pen.globalCompositeOperation = 'destination-in'
    pen.drawImage(edge, 0, 0, temp.width, temp.height)
    const factor = (small ? 210 : 145) / Math.max(temp.width, temp.height)
    ctx.save()
    ctx.translate(small ? 725 : 794, small ? 43 : 32)
    ctx.rotate(0.08)
    ctx.drawImage(temp, 0, 0, temp.width * factor, temp.height * factor)
    ctx.restore()
  }
  ctx.save()
  ctx.translate(small ? 671 : 727, small ? 175 : 140)
  ctx.rotate(-0.18)
  if (small) ctx.scale(1.5, 1.5)
  ctx.strokeStyle = ctx.fillStyle = '#744432ba'
  ctx.lineWidth = 2
  for (const r of [67, 61]) {
    ctx.beginPath()
    ctx.arc(0, 0, r, 0, Math.PI * 2)
    ctx.stroke()
  }
  ctx.textAlign = 'center'
  ctx.font = 'bold 14px Georgia'
  ctx.fillText(country.toUpperCase(), 0, -12, 109)
  ctx.font = '12px Georgia'
  ctx.fillText('PAR AVION', 0, 24)
  for (let k = 0; k < 4; k++) {
    const y = k * 8 - 9
    ctx.beginPath()
    ctx.moveTo(53, y)
    ctx.bezierCurveTo(110, y - 25, 125, y + 25, 207, y)
    ctx.stroke()
  }
  ctx.restore()
  ctx.restore()
}

export default function PaperTurn({
  settle,
  children,
  index,
  image,
  edge,
  reading,
  close,
}: Props) {
  const [present, remove] = usePresence()
  const reduced = useReducedMotion()
  const face = useRef<HTMLDivElement>(null)
  const film = useRef<HTMLCanvasElement>(null)
  const texture = useRef<HTMLCanvasElement>(null)
  const phase = useRef(0)
  const travel = useRef(0)
  const direction = usePresenceData()
  const finish = useRef(remove)
  useLayoutEffect(() => {
    finish.current = remove
  }, [remove])
  const [revision, update] = useState(0)
  const backButton = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    const stamp = new Image(),
      mask = new Image()
    stamp.src = image
    mask.src = edge
    let live = true
    const page = texture.current!
    function prepare() {
      if (!live || !face.current) return
      const portrait = face.current.clientWidth < face.current.clientHeight
      page.width = portrait ? 1100 : 1720
      page.height = portrait ? 1618 : 835
      drawLetter(page, index, stamp, mask)
      update((v) => v + 1)
    }
    Promise.allSettled([
      stamp.decode(),
      mask.decode(),
      document.fonts.ready,
    ]).then(prepare)
    const observer = new ResizeObserver(prepare)
    observer.observe(face.current!)
    return () => {
      live = false
      observer.disconnect()
    }
  }, [image, edge, index])
  useEffect(() => {
    if (reading) backButton.current?.focus({ preventScroll: true })
  }, [reading])
  useLayoutEffect(() => {
    const front = face.current!,
      canvas = film.current!,
      page = texture.current!
    const ctx = canvas.getContext('2d')!
    const from = present ? phase.current : travel.current
    const to = present && !reading ? 0 : 1
    if (present && !from && !to) {
      canvas.width = canvas.height = 1
      front.style.clipPath = 'none'
      return
    }
    const w = front.clientWidth,
      h = front.clientHeight,
      dpr = Math.min(2, devicePixelRatio)
    canvas.width = Math.round(1.6 * w * dpr)
    canvas.height = Math.round(1.4 * h * dpr)
    ctx.scale(dpr, dpr)
    ctx.translate(0.3 * w, 0.2 * h)
    const start = performance.now()
    const duration = reduced ? 0 : (present ? 910 : 1140) * Math.abs(to - from)
    let frame = 0
    function render(now: number) {
      const t = duration
        ? Math.min(1, Math.max(0, (now - start) / duration))
        : 1
      const u = t * t * (3 - 2 * t)
      if (present) phase.current = from + (to - from) * u
      else travel.current = from + (to - from) * u
      const read = phase.current,
        v = travel.current
      // Continue from the exact opening angle if the stamp was just pressed.
      const reverse = direction === -1 && (read === 0 || read === 1)
      const sign = reverse ? -1 : 1
      const amount =
        Math.sin(Math.PI * (read + (1 - read) * v)) + read * v * (1 - v) * 3
      const skew = amount * 0.052 * h
      const fold = (1 - v) * w
      const span =
        w * (read * (1 - v) + (1 - read) * 0.51 * Math.sin(Math.PI * v))
      const ridge = fold + 0.059 * w * amount
      const tip = fold - span
      const left = reverse ? w - ridge : tip
      const right = reverse ? w - tip : ridge
      ctx.clearRect(-0.3 * w, -0.2 * h, 1.6 * w, 1.4 * h)
      ctx.save()
      const shear = (sign * skew * 1.25) / h
      ctx.transform(1, 0, -shear, 1, (shear * h) / 2, 0)
      // Sweep past the overhanging photographs and stamp before retiring the sheet.
      const progress = read + (1 - read) * v
      const margin =
        0.25 *
        w *
        (Math.max(0, 1 - progress * 6) - Math.max(0, progress * 6 - 5))
      const boundary = fold * (1 - read) + margin
      const clip = reverse ? w - boundary : boundary
      const outer = reverse ? '125%' : '-25%'
      front.style.clipPath =
        progress === 0
          ? 'none'
          : progress === 1
            ? 'inset(50%)'
            : `polygon(${outer} -30%,${clip + sign * skew}px -30%,${clip - sign * skew}px 130%,${outer} 130%)`
      if (read === 1 && v === 0) ctx.drawImage(page, 0, 0, w, h)
      else if (progress > 0 && v < 1 && right > left) {
        const length = right - left
        const count = Math.ceil(length / 2)
        const visible = Math.min(1, span / w)
        const contact = reverse ? left : right
        const shade = ctx.createLinearGradient(
          contact,
          0,
          contact + sign * w * 0.12,
          0,
        )
        shade.addColorStop(0, 'rgba(42,22,8,' + amount * 0.42 + ')')
        shade.addColorStop(1, 'rgba(42,22,8,0)')
        ctx.fillStyle = shade
        ctx.fillRect(contact, 0, sign * w * 0.12, h)
        for (let j = 0; j < count; j++) {
          const a = reverse ? 1 - j / count : j / count,
            q = 1 - a
          // Perspective projection of the lifted edge and the rolling crease.
          const z =
            amount *
            (Math.sin(a * Math.PI) * 0.083 +
              0.085 * q +
              0.045 * Math.exp(-q * 12))
          const scale = 1 / (1 - z)
          const X = left + (length * j) / count
          const offset = skew * (0.6 - a)
          const top = (1 - scale) * h * 0.56 + offset
          const sample = a - 0.094 * amount * Math.sin(Math.PI * a)
          const sx = Math.min(
            page.width - 1,
            (reverse ? 1 - sample * visible : sample * visible) * page.width,
          )
          ctx.drawImage(
            page,
            sx,
            0,
            Math.max(1, ((visible * page.width) / count) * 1.3),
            page.height,
            X,
            top,
            length / count + 0.75,
            h * scale,
          )
          const light =
            amount *
            (0.43 * Math.exp(-q * 19) -
              0.16 * Math.exp(-Math.pow((q - 0.09) * 17, 2)) +
              0.13 * Math.sin(a * Math.PI * 2))
          ctx.fillStyle = light > 0 ? '#452c12' : '#fffdf3'
          ctx.globalAlpha = Math.abs(light)
          ctx.fillRect(X, top, length / count + 0.3, h * scale)
          ctx.globalAlpha = 1
        }
      }
      ctx.restore()
      if (t < 1) frame = requestAnimationFrame(render)
      else if (!present) finish.current?.()
    }
    render(start)
    return () => cancelAnimationFrame(frame)
  }, [present, reading, reduced, direction, revision])
  return (
    <div
      className={s.sheet}
      data-exit={!present}
      data-settle={settle}
      data-reading={reading}
      inert={!present}
    >
      <div className={s.face} ref={face} inert={reading}>
        {children}
      </div>
      <canvas ref={texture} hidden />
      <canvas ref={film} className={s.curl} aria-hidden="true" />
      {reading && present && (
        <button
          className={s.return}
          ref={backButton}
          onClick={close}
          aria-label={'Return to photograph. ' + letters[index][2]}
        >
          Return to photograph
        </button>
      )}
    </div>
  )
}
