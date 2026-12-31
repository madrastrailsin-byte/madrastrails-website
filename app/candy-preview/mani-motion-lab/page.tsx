'use client'

import { useState } from 'react'
import { OrbitControls } from '@react-three/drei'
import { CLIPS, ManiCanvas } from '../ManiVisualMaster'

export default function ManiMotionLab() {
  const [clip, setClip] = useState<string>('Idle')
  const [playing, setPlaying] = useState(true)
  const [replay, setReplay] = useState(0)
  const [cartoon, setCartoon] = useState(true)
  const [bg, setBg] = useState('#fff3d6')
  const control = { background: '#fff3d6', color: '#103f49', padding: '10px 14px', borderRadius: 12, fontWeight: 700 }
  return (
    <main style={{ minHeight: '100vh', background: '#103f49', color: '#fff3d6', padding: 24, fontFamily: 'system-ui' }}>
      <p style={{ color: '#ffd43b', letterSpacing: 3 }}>MADRASTRAILS / MOTION LAB</p>
      <h1 style={{ fontSize: 38, fontWeight: 900 }}>MANI 2.0 — மணி</h1>
      <p>21 embedded clips · Manual animation testing</p>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, margin: '18px 0' }}>
        <select aria-label="Animation" value={clip} onChange={e => { setClip(e.target.value); setPlaying(true) }} style={control}>
          {CLIPS.map(name => <option key={name} value={name}>{name.replaceAll('_', ' ')}</option>)}
        </select>
        <button style={control} onClick={() => setPlaying(v => !v)}>{playing ? 'Pause' : 'Play'}</button>
        <button style={control} onClick={() => { setReplay(v => v + 1); setPlaying(true) }}>Replay</button>
        <button style={control} onClick={() => setCartoon(v => !v)}>{cartoon ? 'Candy Cartoon' : 'Original'}</button>
      </div>
      <div style={{ height: '65vh', minHeight: 400, borderRadius: 24, overflow: 'hidden', background: bg }}>
        <ManiCanvas clip={clip} playing={playing} replay={replay} cartoon={cartoon}>
          <OrbitControls enablePan minDistance={2} maxDistance={18} />
        </ManiCanvas>
      </div>
      <div style={{ display: 'flex', gap: 12, marginTop: 16 }}>
        {['#fff3d6','#ffd43b','#8edee5','#ffa89e','#103f49'].map(c => <button key={c} aria-label={'Background '+c} onClick={() => setBg(c)} style={{ background: c, width: 36, height: 36, borderRadius: '50%', border: '2px solid white' }} />)}
      </div>
      <p style={{ marginTop: 16 }}>Clips loop for inspection only. Website interactions are not enabled in this lab.</p>
    </main>
  )
}
