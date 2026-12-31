'use client'

import { Suspense, useEffect, useMemo, type ReactNode } from 'react'
import { Canvas, useFrame, useLoader } from '@react-three/fiber'
import { useManiResources } from '@/components/useManiResources'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { clone } from 'three/addons/utils/SkeletonUtils.js'
import * as THREE from 'three'

const URL = '/models/mani/candy-motion/mani.gltf'
export const CLIPS = ["Running", "Walking", "Agree_Gesture", "Axe_Breathe_and_Look_Around", "Bar_Hang_Idle", "Confused_Scratch", "Idle", "Jump_Over_Obstacle_2", "Jumping_Down", "Listening_Gesture", "Sit_to_Stand_Transition_M", "Sitting_Answering_Questions", "Step_Forward_and_Push", "Talk_with_Hands_Open", "Talk_with_Left_Hand_Raised", "Talk_with_Right_Hand_Open", "Thoughtful_Walk", "Walk_to_Sit", "Wave_One_Hand", "climbing_down_wall", "climbing_up_wall"] as const

function Actor({ clip, playing, replay, cartoon, heading, once, inPlace, onFinished }: { clip: string; playing: boolean; replay: number; cartoon: boolean; heading: number; once: boolean; inPlace: boolean; onFinished?: (clip: string) => void }) {
  const { scene, animations } = useLoader(GLTFLoader, inPlace ? '/models/mani/candy-motion/mani-companion.gltf' : URL)
  const { root, mixer } = useMemo(() => {
    const root = clone(scene)
    root.updateMatrixWorld(true)
    if (cartoon) {
      const gradient = new THREE.DataTexture(new Uint8Array([100, 185, 255]), 3, 1, THREE.RedFormat)
      gradient.minFilter = gradient.magFilter = THREE.NearestFilter
      gradient.generateMipmaps = false
      gradient.needsUpdate = true
      const meshes: THREE.SkinnedMesh[] = []
      root.traverse(obj => { if (obj instanceof THREE.SkinnedMesh) meshes.push(obj) })
      for (const mesh of meshes) {
        const convert = (mat: THREE.Material) => {
          const old = mat as THREE.MeshStandardMaterial
          return new THREE.MeshToonMaterial({ map: old.map ?? null, color: old.color?.clone() ?? new THREE.Color(0xffffff), gradientMap: gradient, toneMapped: false, side: old.side })
        }
        mesh.material = Array.isArray(mesh.material) ? mesh.material.map(convert) : convert(mesh.material)
        // The outline shares the animated skeleton; it is not a static shell.
        const ink = new THREE.MeshBasicMaterial({ color: '#34231e', side: THREE.BackSide, toneMapped: false })
        ink.onBeforeCompile = shader => {
          shader.vertexShader = shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed += normalize(normal) * 0.0075;')
        }
        const outline = new THREE.SkinnedMesh(mesh.geometry, ink)
        outline.name = 'CandyOutline'
        outline.bindMode = mesh.bindMode
        outline.bind(mesh.skeleton, mesh.bindMatrix)
        outline.frustumCulled = false
        mesh.frustumCulled = false
        mesh.add(outline)
      }
    }
    root.traverse(obj => { if (obj instanceof THREE.SkinnedMesh) obj.frustumCulled = false })
    return { root, mixer: new THREE.AnimationMixer(root) }
  }, [scene, cartoon])
  useManiResources(root)

  useEffect(() => {
    const source = animations.find(a => a.name === clip)
    if (!source) return
    const anchored = inPlace
    const selected = anchored ? source.clone() : source
    if (anchored) {
      // Preserve joint rotations and vertical movement. Only cancel the baked
      // forward/sideways travel that would otherwise leave the small canvas.
      const idle = animations.find(a => a.name === 'Idle')
      const reference = idle?.tracks.find(t => /hips\.position$/i.test(t.name))
      for (const track of selected.tracks) {
        if (!/hips\.position$/i.test(track.name) || track.getValueSize() !== 3) continue
        const x = reference?.values[0] ?? track.values[0]
        const z = reference?.values[2] ?? track.values[2]
        for (let i = 0; i < track.values.length; i += 3) {
          track.values[i] = x
          if (clip === 'climbing_up_wall' || clip === 'climbing_down_wall' || clip === 'Jumping_Down') {
            // The website translates the stage during a climb. Keep the hip
            // height stable so the baked rise does not double the movement.
            track.values[i + 1] = reference?.values[1] ?? 0.63
          }
          track.values[i + 2] = z
        }
      }
    }
    const action = mixer.clipAction(selected)
    action.reset().setLoop(once ? THREE.LoopOnce : THREE.LoopRepeat, once ? 1 : Infinity)
    action.clampWhenFinished = once
    const finished = () => onFinished?.(clip)
    if (once) mixer.addEventListener('finished', finished)
    action.play()
    mixer.update(0)
    return () => {
      mixer.removeEventListener('finished', finished)
      mixer.stopAllAction()
      if (anchored) mixer.uncacheClip(selected)
    }
  }, [mixer, animations, clip, replay, once, inPlace, onFinished])

  useFrame((_, delta) => { if (playing) mixer.update(Math.min(delta, 0.05)) })
  return <group position={[0, -1.4, 0]} scale={2.8 / 1.9} rotation={[0, heading, 0]}><primitive object={root} /></group>
}



export function ManiCanvas({
  clip = 'Idle',
  playing = true,
  replay = 0,
  cartoon = true,
  heading = 0,
  once = false,
  inPlace = false,
  onFinished,
  children
}: {
  clip?: string
  playing?: boolean
  replay?: number
  cartoon?: boolean
  heading?: number
  once?: boolean
  inPlace?: boolean
  onFinished?: (clip: string) => void
  children?: ReactNode
}) {
  return (
<Canvas flat frameloop={inPlace && !playing ? 'demand' : 'always'} camera={{ position: [0, 0.1, 6.5], fov: 40 }} dpr={[1, 2]}>
          <ambientLight intensity={0.9} />
          <directionalLight position={[3, 5, 5]} intensity={2.2} />
          <directionalLight position={[-3, 1, 2]} intensity={0.5} />
          <Suspense fallback={null}><Actor clip={clip} playing={playing} replay={replay} cartoon={cartoon} heading={heading} once={once} inPlace={inPlace} onFinished={onFinished} /></Suspense>
          {children}
        </Canvas>
  )
}
