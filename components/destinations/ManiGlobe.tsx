'use client'

import { useEffect, useMemo, useRef } from 'react'
import { useFrame, useLoader } from '@react-three/fiber'
import { useManiResources } from '@/components/useManiResources'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { useAnimations } from '@react-three/drei'
import { clone } from 'three/addons/utils/SkeletonUtils.js'
import * as THREE from 'three'

export default function ManiGlobe({ radius }: { radius: number }) {
  const { scene, animations } = useLoader(GLTFLoader,
    '/models/mani/Mani_Master_38_Animations.glb'
  )
  const model = useMemo(() => {
    const object = clone(scene)
    object.traverse(child => {
      if (child instanceof THREE.Mesh) {
        child.frustumCulled = false
        child.raycast = () => {}
      }
    })
    return object
  }, [scene])

  useManiResources(model)

  const group = useRef<THREE.Group>(null)
  const { actions } = useAnimations(animations, model)
  const elapsed = useRef(0)

  const vectors = useMemo(() => ({
    up: new THREE.Vector3(),
    forward: new THREE.Vector3(),
    right: new THREE.Vector3(),
    matrix: new THREE.Matrix4(),
    rotation: new THREE.Quaternion()
  }), [])

  useEffect(() => {
    const running = actions.Running
    running?.reset().fadeIn(0.2).play()
    return () => { running?.stop() }
  }, [actions])

  useFrame(({ camera }, delta) => {
    if (!group.current) return

    elapsed.current += Math.min(delta, 0.05)
    const phase = elapsed.current * 0.75
    const angle = Math.sin(phase) * 0.65
    const direction = Math.cos(phase) >= 0 ? 1 : -1
    const height = 0.69
    const horizontal = Math.sqrt(1 - height * height)

    const { up, forward, right, matrix, rotation } = vectors

    up.set(
      Math.sin(angle) * horizontal,
      height,
      Math.cos(angle) * horizontal
    ).applyQuaternion(camera.quaternion).normalize()

    forward.set(
      Math.cos(angle) * direction,
      0,
      -Math.sin(angle) * direction
    ).applyQuaternion(camera.quaternion).normalize()

    right.crossVectors(up, forward).normalize()
    matrix.makeBasis(right, up, forward)
    rotation.setFromRotationMatrix(matrix)

    group.current.position.copy(up).multiplyScalar(radius * 1.02)
    group.current.quaternion.slerp(rotation, 1 - Math.exp(-12 * delta))
    group.current.visible = true

    actions.Running?.setEffectiveTimeScale(
      0.3 + Math.abs(Math.cos(phase)) * 1.2
    )
  })

  return (
    <group ref={group} scale={0.29} visible={false} dispose={null}>
      <primitive object={model} />
    </group>
  )
}
