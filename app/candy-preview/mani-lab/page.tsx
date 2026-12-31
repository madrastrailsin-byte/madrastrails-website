'use client'

import { Suspense, useMemo, useState } from 'react'
import { Canvas, useLoader } from '@react-three/fiber'
import { useManiResources } from '@/components/useManiResources'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { OrbitControls } from '@react-three/drei'
import * as THREE from 'three'

const URL = '/models/mani/candy-web/mani-v2.gltf'

type Mode = 'Original' | 'Cel Shaded' | 'Candy Cartoon'

function Mani({ mode }: { mode: Mode }) {
  const { scene } = useLoader(GLTFLoader, URL)

  const model = useMemo(() => {
    const root = scene.clone(true)

    const gradient = new THREE.DataTexture(
      new Uint8Array([100, 185, 255]),
      3, 1, THREE.RedFormat
    )
    gradient.minFilter = THREE.NearestFilter
    gradient.magFilter = THREE.NearestFilter
    gradient.generateMipmaps = false
    gradient.needsUpdate = true

    const meshes: THREE.Mesh[] = []

    root.traverse(obj => {
      if (obj instanceof THREE.Mesh) meshes.push(obj)
    })

    meshes.forEach(mesh => {
      if (mode === 'Original') return

      const convert = (mat: THREE.Material) => {
        const old = mat as THREE.MeshStandardMaterial

        return new THREE.MeshToonMaterial({
          map: old.map || null,
          color: old.color?.clone() || new THREE.Color(0xffffff),
          gradientMap: gradient,
          toneMapped: false
        })
      }

      mesh.material = Array.isArray(mesh.material)
        ? mesh.material.map(convert)
        : convert(mesh.material)

      if (mode === 'Candy Cartoon') {
        const outline = new THREE.Mesh(
          mesh.geometry,
          new THREE.ShaderMaterial({
            side: THREE.BackSide,
            uniforms: {
              thickness: { value: 0.011 },
              ink: { value: new THREE.Color('#34231e') }
            },
            vertexShader: `
              uniform float thickness;
              void main() {
                vec4 p = modelViewMatrix * vec4(position, 1.0);
                p.xyz += normalize(normalMatrix * normal) * thickness;
                gl_Position = projectionMatrix * p;
              }
            `,
            fragmentShader: `
              uniform vec3 ink;
              void main() {
                gl_FragColor = vec4(ink, 1.0);
              }
            `
          })
        )
        mesh.add(outline)
      }
    })

    return root
  }, [scene, mode])

  useManiResources(model)

  const bounds = new THREE.Box3().setFromObject(model)
  const center = bounds.getCenter(new THREE.Vector3())
  const size = bounds.getSize(new THREE.Vector3())
  const scale = 2.8 / size.y

  return (
    <group
      scale={scale}
      position={[
        -center.x * scale,
        -center.y * scale,
        -center.z * scale
      ]}
    >
      <primitive object={model} />
    </group>
  )
}

export default function ManiLab() {
  const [mode, setMode] = useState<Mode>('Candy Cartoon')
  const [bg, setBg] = useState('#fff3d6')
  const [rotate, setRotate] = useState(false)

  return (
    <main style={{
      minHeight: '100vh',
      background: '#103f49',
      padding: 24,
      color: '#fff3d6',
      fontFamily: 'system-ui'
    }}>
      <p style={{ color: '#ffd43b', letterSpacing: 3 }}>
        MADRASTRAILS / CHARACTER LAB
      </p>

      <h1 style={{ fontSize: 42, fontWeight: 900 }}>
        MANI 2.0 — மணி
      </h1>

      <p>Madras Macha · Candy Sports Edition</p>

      <div style={{
        display: 'flex', flexWrap: 'wrap',
        gap: 10, margin: '20px 0'
      }}>
        {(['Original', 'Cel Shaded', 'Candy Cartoon'] as Mode[]).map(item => (
          <button key={item} onClick={() => setMode(item)} style={{
            background: mode === item ? '#ffd43b' : '#fff3d6',
            color: '#103f49', padding: '10px 18px',
            borderRadius: 24, fontWeight: 800
          }}>{item}</button>
        ))}

        <button onClick={() => setRotate(v => !v)}>
          {rotate ? 'Pause rotation' : 'Auto rotate'}
        </button>
      </div>

      <div style={{
        height: '68vh', minHeight: 420,
        background: bg, borderRadius: 24,
        overflow: 'hidden'
      }}>
        <Canvas flat
          camera={{ position: [0, 0.1, 5.5], fov: 40 }}
          dpr={[1, 2]}
        >
          <ambientLight intensity={0.9} />
          <directionalLight position={[3, 5, 5]} intensity={2.2} />
          <directionalLight position={[-3, 1, 2]} intensity={0.5} />
          <Suspense fallback={null}>
            <Mani mode={mode} />
          </Suspense>
          <OrbitControls
            enablePan={false}
            autoRotate={rotate}
            autoRotateSpeed={1.5}
          />
        </Canvas>
      </div>

      <div style={{ display: 'flex', gap: 12, marginTop: 18 }}>
        {['#fff3d6', '#ffd43b', '#8edee5', '#ffa89e', '#103f49'].map(c => (
          <button key={c} onClick={() => setBg(c)}
            aria-label={'Background ' + c}
            style={{
              background: c, width: 36, height: 36,
              borderRadius: '50%', border: '2px solid white'
            }}
          />
        ))}
      </div>
    </main>
  )
}
