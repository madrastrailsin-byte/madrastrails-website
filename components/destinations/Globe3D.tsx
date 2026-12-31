'use client'

import { Suspense, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame, useLoader, useThree } from '@react-three/fiber'
import { Html, OrbitControls } from '@react-three/drei'
import { useReducedMotion } from 'framer-motion'
import * as THREE from 'three'
import ManiGlobe from './ManiGlobe'
import { useCloudTexture } from './useCloudTexture'
import { destinationMetadata } from '@/lib/destinations'

interface GlobeProps {
  selectedDestination?: string
  onSelectDestination?: (id: string, source?: 'marker') => void
  onArrival?: (id: string) => void
  onMarkerProjection?: (u?: number, v?: number) => void
}

const RADIUS = 7.69
const DISTANCE = 24
const FRONT = new THREE.Vector3(0, 0, 1)

// Matches the equirectangular coastline mask and the existing destination coordinates.
function coordinate(latitude: number, longitude: number, radius = RADIUS) {
  const lat = THREE.MathUtils.degToRad(latitude)
  const lon = THREE.MathUtils.degToRad(longitude)
  return new THREE.Vector3(
    radius * Math.cos(lat) * Math.cos(lon),
    radius * Math.sin(lat),
    -radius * Math.cos(lat) * Math.sin(lon),
  )
}

function smootherStep(time: number, start: number, end: number) {
  const t = THREE.MathUtils.clamp((time - start) / (end - start), 0, 1)
  return t * t * t * (t * (t * 6 - 15) + 10)
}

function DestinationRadarPulse({ arrival }: { arrival: { current: number } }) {
  const rings = useRef<THREE.Group>(null)
  const motionPreference = useRef<MediaQueryList>(null)
  const elapsed = useRef(0)

  useEffect(() => {
    motionPreference.current = window.matchMedia('(prefers-reduced-motion: reduce)')
  }, [])

  useFrame((_, delta) => {
    const group = rings.current
    if (!group) return

    group.visible = arrival.current === 1 && motionPreference.current?.matches === false
    if (!group.visible) {
      elapsed.current = 0
      return
    }

    group.children.forEach((child, index) => {
      const ring = child as THREE.Mesh<THREE.RingGeometry, THREE.MeshBasicMaterial>
      const phase = (elapsed.current / 1.8 + index * 0.5) % 1
      ring.scale.setScalar(1 + 3 * phase)
      ring.material.opacity = 0.72 * (1 - phase) ** 2
    })
    elapsed.current += delta
  })

  return (
    <group ref={rings} position={[0, 0, 0.025]} visible={false}>
      {[0, 1].map(index => (
        <mesh key={index} raycast={() => null}>
          <ringGeometry args={[0.128, 0.143, 64]} />
          <meshBasicMaterial color="#f4cc79" transparent opacity={0} depthTest depthWrite={false} toneMapped={false} />
        </mesh>
      ))}
    </group>
  )
}

function DestinationMarker({ marker, selected, arrival, onSelect, markerScale = 1 }: {
  markerScale?: number
  marker: (typeof destinationMetadata)[number] & { position: THREE.Vector3; orientation: THREE.Quaternion }
  selected: boolean
  arrival: { current: number }
  onSelect?: (id: string) => void
}) {
  const [hovered, setHovered] = useState(false)
  const glow = useRef<THREE.ShaderMaterial>(null)
  const gold = useRef<THREE.ShaderMaterial>(null)
  const emphasis = useRef(0)
  const reducedMotion = useReducedMotion()
  const haloUniforms = useMemo(() => ({
    strength: { value: 0.42 },
    goldColor: { value: new THREE.Color('#ff9a23') },
  }), [])

  const goldUniforms = useMemo(() => ({
    shimmer: { value: 0 },
    emphasis: { value: 0 },
  }), [])

  useFrame(({ clock }, delta) => {
    if (!glow.current || !gold.current) return

    const target = hovered ? 1 : selected ? 0.3 + 0.7 * arrival.current : 0
    emphasis.current = reducedMotion ? target : THREE.MathUtils.damp(emphasis.current, target, 8, delta)
    const breathing = reducedMotion ? 0 : Math.sin(clock.elapsedTime * 1.3 + marker.longitude / 45)

    glow.current.uniforms.strength.value = 0.42 + 0.035 * breathing + 0.23 * emphasis.current
    gold.current.uniforms.shimmer.value = breathing
    gold.current.uniforms.emphasis.value = emphasis.current
  })

  return <group position={marker.position} quaternion={marker.orientation}>
    {selected && <DestinationRadarPulse arrival={arrival} />}
    <group scale={[markerScale, markerScale, 1]}>
    <mesh
      position={[0, 0, 0.025]}
      onPointerOver={e => {
        e.stopPropagation()
        setHovered(true)
        document.body.style.cursor = 'pointer'
      }}
      onPointerOut={() => {
        setHovered(false)
        document.body.style.cursor = ''
      }}
      onClick={e => {
        e.stopPropagation()
        if (e.delta <= 4) onSelect?.(marker.id)
      }}
    >
      <circleGeometry args={[0.29, 32]} />
      <meshBasicMaterial transparent opacity={0} depthWrite={false} side={THREE.FrontSide} />
    </mesh>
    {hovered && (
      <mesh position={[0, 0, 0.035]}>
        <ringGeometry args={[0.13, 0.145, 48]} />
        <meshBasicMaterial color="#f4cc79" transparent opacity={0.9} depthWrite={false} side={THREE.DoubleSide} />
      </mesh>
    )}
    <mesh position={[0, 0, 0.15]}>
      <planeGeometry args={[0.94, 0.94]} />
      <shaderMaterial ref={glow} uniforms={haloUniforms} transparent depthWrite={false}
        blending={THREE.AdditiveBlending} toneMapped={false}
        vertexShader={`
          varying vec2 haloUv;
          void main() {
            haloUv = uv;
            vec4 centre = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0);
            gl_Position = projectionMatrix * (centre + vec4(position.xy, 0.0, 0.0));
          }
        `}
        fragmentShader={`
          varying vec2 haloUv;
          uniform float strength;
          uniform vec3 goldColor;
          void main() {
            vec2 offset = 2.0 * haloUv - 1.0;
            float radiusSquared = dot(offset, offset);
            float bloom = exp(-6.5 * radiusSquared) * (1.0 - smoothstep(0.55, 1.0, radiusSquared));
            gl_FragColor = vec4(goldColor, strength * bloom);
            #include <colorspace_fragment>
          }
        `} />
    </mesh>
    <mesh position={[0, 0, 0.025]} scale={selected || hovered ? 1.12 : 1}>
      <circleGeometry args={[0.075, 32]} />
      <shaderMaterial ref={gold} uniforms={goldUniforms} toneMapped={false}
        vertexShader={`
          varying vec3 viewNormal;
          varying vec3 viewPosition;
          void main() {
            viewNormal = normalMatrix * normal;
            vec4 vertex = modelViewMatrix * vec4(position, 1.0);
            viewPosition = vertex.xyz;
            gl_Position = projectionMatrix * vertex;
          }
        `}
        fragmentShader={`
          varying vec3 viewNormal;
          varying vec3 viewPosition;
          uniform float shimmer;
          uniform float emphasis;
          void main() {
            vec3 n = normalize(viewNormal);
            vec3 eye = normalize(-viewPosition);
            vec3 light = normalize(eye + vec3(-0.42, 0.53, 0.0));
            float facing = max(dot(n, eye), 0.0);
            float lit = max(dot(n, light), 0.0);
            vec3 amber = vec3(0.55, 0.062, 0.004);
            vec3 orangeGold = vec3(1.0, 0.35, 0.019);
            vec3 hotGold = vec3(1.0, 0.79, 0.28);
            vec3 colour = mix(amber, orangeGold, smoothstep(0.02, 0.72, facing) * (0.55 + 0.45 * lit));
            colour = mix(colour, hotGold, pow(lit, 5.0) * (0.84 + 0.06 * shimmer));
            colour += vec3(0.28, 0.35, 0.29) * pow(lit, 26.0) * (0.85 + 0.3 * emphasis);
            gl_FragColor = vec4(colour, 1.0);
            #include <colorspace_fragment>
          }
        `} />
    </mesh>
    {hovered && <Html position={[0, .52, .08]} center occlude style={{ pointerEvents: 'none', whiteSpace: 'nowrap', color: '#f4deb1', fontSize: 13, fontWeight: 500, letterSpacing: '0.04em', textShadow: '0 2px 8px #020b12, 0 0 12px #020b12' }}>{marker.name}</Html>}
  </group>
  </group>
}




function PrecisionMarkers({
  markers, earthGroup, selectedDestination, arrival, onSelect, hoverLock
}: {
  markers: Parameters<typeof DestinationMarker>[0]['marker'][]
  earthGroup: { current: THREE.Group | null }
  selectedDestination?: string
  arrival: { current: number }
  hoverLock: { current: boolean }
  onSelect?: (id: string) => void
}) {
  const { gl, camera } = useThree()
  const reducedMotion = useReducedMotion()
  const update = useRef<((time: number) => void) | null>(null)
  const latest = useRef({ selectedDestination, onSelect, reducedMotion })

  useEffect(() => {
    latest.current = { selectedDestination, onSelect, reducedMotion }
  }, [selectedDestination, onSelect, reducedMotion])

  useEffect(() => {
    const canvas = gl.domElement
    const host = canvas.parentElement
    if (!host) return

    const previousPosition = host.style.position
    const previousCursor = canvas.style.cursor

    if (getComputedStyle(host).position === 'static') {
      host.style.setProperty('position', 'relative')
    }

    const layer = document.createElement('div')
    Object.assign(layer.style, {
      position: 'absolute',
      inset: '0',
      pointerEvents: 'none',
      overflow: 'hidden',
      isolation: 'isolate'
    })
    layer.setAttribute('aria-hidden', 'true')
    host.appendChild(layer)

    const entries = markers.map(marker => {
      const el = document.createElement('div')
      const core = document.createElement('div')
      const ring = document.createElement('div')

      Object.assign(el.style, {
        position: 'absolute',
        left: '0',
        top: '0',
        width: '0',
        height: '0',
        visibility: 'hidden'
      })

      Object.assign(core.style, {
        position: 'absolute',
        width: '7px',
        height: '7px',
        borderRadius: '50%',
        background: '#EBCD89',
        transform: 'translate(-50%, -50%)'
      })

      Object.assign(ring.style, {
        position: 'absolute',
        width: '15px',
        height: '15px',
        border: '1px solid #DDBB76',
        boxSizing: 'border-box',
        borderRadius: '50%'
      })

      el.append(ring, core)
      layer.appendChild(el)

      return {
        marker, el, core, ring,
        x: 0, y: 0, visible: false
      }
    })

    const label = document.createElement('div')
    Object.assign(label.style, {
      position: 'absolute',
      display: 'none',
      color: '#F4DEB1',
      background: 'rgba(4,15,23,0.92)',
      border: '1px solid rgba(221,187,118,0.35)',
      borderRadius: '4px',
      padding: '5px 9px',
      fontSize: '12px',
      letterSpacing: '0.04em',
      whiteSpace: 'nowrap',
      transform: 'translate(-50%, calc(-100% - 13px))',
      zIndex: '2'
    })
    layer.appendChild(label)

    let mouse: { x: number; y: number } | null = null
    let down: { x: number; y: number } | null = null
    let dragged = false

    function nearest(clientX: number, clientY: number) {
      const rect = canvas.getBoundingClientRect()
      const x = clientX - rect.left
      const y = clientY - rect.top

      if (x < 0 || y < 0 || x > rect.width || y > rect.height)
        return undefined

      let best = 20 * 20
      let result: typeof entries[number] | undefined

      for (const item of entries) {
        if (!item.visible) continue
        const distance = (item.x - x) ** 2 + (item.y - y) ** 2
        if (distance < best) {
          best = distance
          result = item
        }
      }
      return result
    }

    function move(e: PointerEvent) {
      mouse = { x: e.clientX, y: e.clientY }
      if (!e.buttons) dragged = false
      hoverLock.current = !e.buttons && Boolean(nearest(e.clientX, e.clientY))

      if (down && e.buttons &&
        Math.hypot(e.clientX - down.x, e.clientY - down.y) > 5) {
        dragged = true
      }
    }

    function press(e: PointerEvent) {
      if (e.button !== 0) return
      down = { x: e.clientX, y: e.clientY }
      dragged = false
    }

    function leave() {
      mouse = null
      hoverLock.current = false
      canvas.style.setProperty('cursor', previousCursor)
      label.style.display = 'none'
    }

    function cancel() {
      down = null
      dragged = true
      leave()
    }

    function click(e: MouseEvent) {
      const valid = down && !dragged &&
        Math.hypot(e.clientX - down.x, e.clientY - down.y) <= 5

      down = null
      if (!valid) return

      const target = nearest(e.clientX, e.clientY)
      if (!target) return

      e.preventDefault()
      e.stopImmediatePropagation()
      latest.current.onSelect?.(target.marker.id)
    }

    host.addEventListener('pointermove', move, true)
    host.addEventListener('pointerdown', press, true)
    host.addEventListener('pointerleave', leave)
    host.addEventListener('pointercancel', cancel)
    host.addEventListener('click', click, true)

    const point = new THREE.Vector3()
    const centre = new THREE.Vector3()
    const normal = new THREE.Vector3()
    const eye = new THREE.Vector3()
    const cameraWorld = new THREE.Vector3()

    update.current = (time) => {
      const globe = earthGroup.current
      if (!globe) return

      globe.updateWorldMatrix(true, false)
      camera.updateMatrixWorld()
      camera.getWorldPosition(cameraWorld)
      centre.setFromMatrixPosition(globe.matrixWorld)

      const rect = canvas.getBoundingClientRect()

      for (const item of entries) {
        point.copy(item.marker.position)
          .applyMatrix4(globe.matrixWorld)

        normal.copy(point).sub(centre).normalize()
        eye.copy(cameraWorld).sub(point).normalize()

        const facing = normal.dot(eye)
        point.project(camera)

        item.visible = facing > 0.015 &&
          Math.abs(point.x) <= 1 &&
          Math.abs(point.y) <= 1 &&
          Math.abs(point.z) <= 1

        item.el.style.visibility =
          item.visible ? 'visible' : 'hidden'

        if (!item.visible) continue

        item.x = (point.x + 1) * rect.width / 2
        item.y = (1 - point.y) * rect.height / 2

        item.el.style.transform =
          `translate3d(${item.x}px,${item.y}px,0)`
      }

      const active = mouse && !dragged
        ? nearest(mouse.x, mouse.y)
        : undefined

      hoverLock.current = Boolean(active)
      canvas.style.setProperty('cursor', active ? 'pointer' : previousCursor)

      entries.forEach((item, i) => {
        if (!item.visible) return

        const hovered = item === active
        const selected =
          item.marker.id === latest.current.selectedDestination

        const pulse = latest.current.reducedMotion ? 0 :
          (1 - Math.cos(time * Math.PI * 2 / 3.2 + i * 0.6)) / 2

        const selectedPulse = selected && arrival.current === 1

        const size = hovered ? 1.35 : selected ? 1.2 : 1
        const ringSize = hovered ? 1.35 :
          selectedPulse ? 1.2 + pulse * 0.5 :
          0.85 + pulse * 0.3

        item.core.style.transform =
          `translate(-50%,-50%) scale(${size})`

        item.ring.style.transform =
          `translate(-50%,-50%) scale(${ringSize})`

        item.ring.style.opacity = String(
          hovered ? 0.95 :
          selectedPulse ? 0.85 - pulse * 0.45 :
          0.42 - pulse * 0.28
        )
      })

      if (active) {
        label.textContent = active.marker.name
        label.style.left = active.x + 'px'
        label.style.top = active.y + 'px'
        label.style.display = 'block'
      } else {
        label.style.display = 'none'
      }
    }

    return () => {
      update.current = null
      hoverLock.current = false
      layer.remove()
      canvas.style.setProperty('cursor', previousCursor)
      host.style.setProperty('position', previousPosition)

      host.removeEventListener('pointermove', move, true)
      host.removeEventListener('pointerdown', press, true)
      host.removeEventListener('pointerleave', leave)
      host.removeEventListener('pointercancel', cancel)
      host.removeEventListener('click', click, true)
    }
  }, [gl, camera, markers, earthGroup, arrival, hoverLock])

  useFrame(({ clock }) => {
    update.current?.(clock.elapsedTime)
  })

  return null
}

function DesktopAtmosphere() {
  const [enabled, setEnabled] = useState(false)

  useEffect(() => {
    const media = window.matchMedia('(min-width: 1021px)')
    const update = () => setEnabled(media.matches)
    update()
    media.addEventListener('change', update)
    return () => media.removeEventListener('change', update)
  }, [])

  if (!enabled) return null

  const vertex = `
    varying vec3 vNormal;
    varying vec3 vView;
    varying vec3 vWorldNormal;

    void main() {
      vec4 mv = modelViewMatrix * vec4(position, 1.0);
      vNormal = normalize(normalMatrix * normal);
      vView = -mv.xyz;
      vWorldNormal = normalize(mat3(modelMatrix) * normal);
      gl_Position = projectionMatrix * mv;
    }
  `

  const fragment = `
    uniform float inner;
    varying vec3 vNormal;
    varying vec3 vView;
    varying vec3 vWorldNormal;

    void main() {
      float facing = abs(dot(normalize(vNormal), normalize(vView)));
      float sunlight = smoothstep(-0.35, 0.85,
        dot(normalize(vWorldNormal), normalize(vec3(22.0, 13.0, 8.0))));

      float outerGlow = smoothstep(0.0, 0.34, facing);
      float innerGlow = pow(1.0 - facing, 3.5);

      float strength = mix(outerGlow * 0.36, innerGlow * 0.15, inner);
      strength *= mix(0.18, 1.0, sunlight);

      vec3 blue = mix(
        vec3(0.025, 0.27, 0.55),
        vec3(0.10, 0.72, 1.0),
        sunlight
      );

      gl_FragColor = vec4(blue, strength);
      #include <colorspace_fragment>
    }
  `

  return (
    <>
      <mesh raycast={() => null} renderOrder={-2}>
        <sphereGeometry args={[RADIUS * 1.012, 96, 64]} />
        <shaderMaterial
          vertexShader={vertex}
          fragmentShader={fragment}
          uniforms={{ inner: { value: 0 } }}
          side={THREE.BackSide}
          blending={THREE.AdditiveBlending}
          transparent
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>

      <mesh raycast={() => null} renderOrder={-1}>
        <sphereGeometry args={[RADIUS * 1.005, 96, 64]} />
        <shaderMaterial
          vertexShader={vertex}
          fragmentShader={fragment}
          uniforms={{ inner: { value: 1 } }}
          blending={THREE.AdditiveBlending}
          transparent
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>
    </>
  )
}


function configureTexture(texture: THREE.Texture, colorSpace: THREE.ColorSpace) {
  texture.colorSpace = colorSpace
  texture.anisotropy = 8
  texture.needsUpdate = true
}

function LegacyEarthMaterial() {
  const [day, normal, specular] = useLoader(
    THREE.TextureLoader,
    [
      '/textures/nasa-original/earth_day_8k.png',
      '/textures/nasa-original/earth_normal_8k.png',
      '/textures/earth_specular_8k.733e74bbe1ff.png'
    ]
  )

  const oceanMask = useLoader(
    THREE.TextureLoader,
    '/textures/earth-cartographic-mask.webp'
  )

  useLayoutEffect(() => {
    configureTexture(day, THREE.SRGBColorSpace)
    configureTexture(normal, THREE.NoColorSpace)
    configureTexture(specular, THREE.NoColorSpace)
  }, [day, normal, specular])

  return (
    <meshPhysicalMaterial
      map={day}
      normalMap={normal}
      normalScale={new THREE.Vector2(0.10, 0.10)}
      roughness={0.90}
      metalness={0}
      specularIntensityMap={specular}
      specularIntensity={0.38}
      onBeforeCompile={(shader) => {
        shader.uniforms.oceanMask = { value: oceanMask }
        shader.fragmentShader =
          'uniform sampler2D oceanMask;\n' + shader.fragmentShader

        shader.fragmentShader = shader.fragmentShader.replace(
          '#include <map_fragment>',
          `#include <map_fragment>
          float ocean = smoothstep(
            0.25, 0.75,
            texture2D(oceanMask, vMapUv).r
          );
          vec3 sapphire = vec3(0.012, 0.055, 0.13);
          float luminance = dot(sapphire, vec3(0.2126, 0.7152, 0.0722));
          sapphire = mix(sapphire, vec3(luminance), 0.15);
          diffuseColor.rgb = mix(
            diffuseColor.rgb,
            max(diffuseColor.rgb, sapphire),
            ocean * 0.432
          );`
        )
      }}
    />
  )
}


function CompactCloudMaterial() {
  const clouds = useCloudTexture(true)
  return (
    <meshBasicMaterial
          alphaMap={clouds}
          color="#eaf5ff"
          transparent
          opacity={0.24}
          depthWrite={false}
          blending={THREE.NormalBlending}
          alphaTest={0.03}
        />
  )
}

function LegacyCloudMaterial() {
  const cloud = useLoader(
    THREE.TextureLoader,
    '/textures/nasa-original/earth_clouds_8k.jpg'
  )

  useLayoutEffect(() => {
    configureTexture(cloud, THREE.SRGBColorSpace)
  }, [cloud])

  return (
    <meshStandardMaterial
      map={cloud}
      alphaMap={cloud}
      color="#f4f2ef"
      transparent
      opacity={0.80}
      depthWrite={false}
      roughness={0.9}
      metalness={0}
    />
  )
}

function Earth({ selectedDestination, onSelectDestination, onArrival, onMarkerProjection }: GlobeProps) {
  const source = useLoader(THREE.TextureLoader, '/textures/earth-day-4k.webp')
  const coastlineMask = useLoader(THREE.TextureLoader, '/textures/earth-cartographic-mask.webp')
  const cloudRef = useRef<THREE.Mesh>(null)
  const earthGroup = useRef<THREE.Group>(null)

  const { camera } = useThree()

  const [legacyDesktop, setLegacyDesktop] = useState(() =>
    typeof window !== 'undefined' &&
    window.matchMedia('(min-width: 1021px)').matches
  )

  useEffect(() => {
    const media = window.matchMedia('(min-width: 1021px)')
    const update = () => setLegacyDesktop(media.matches)
    update()
    media.addEventListener('change', update)
    return () => media.removeEventListener('change', update)
  }, [])

  const reducedMotion = useReducedMotion()
  const transition = useRef<{
    start: THREE.Quaternion
    end: THREE.Quaternion
    cameraDirection: THREE.Vector3
    orbitSide: THREE.Vector3
    duration: number
    elapsed: number
  } | null>(null)
  const arrival = useRef(0)
  const idleElapsed = useRef(0)
  const hoverLock = useRef(false)
  const directSelection = useRef<{ id: string; expires: number } | null>(null)
  const reportedArrival = useRef(false)
  const projectionTime = useRef(0)
  const screenPoint = useMemo(() => new THREE.Vector3(), [])
  const markerNormal = useMemo(() => new THREE.Vector3(), [])
  const cameraRay = useMemo(() => new THREE.Vector3(), [])
  const initialDestination = useRef(selectedDestination)
  const hasChangedDestination = useRef(false)
  const markers = useMemo(() => destinationMetadata.map(destination => {
    const position = coordinate(destination.latitude, destination.longitude, RADIUS + 0.012)
    const orientation = new THREE.Quaternion().setFromUnitVectors(FRONT, position.clone().normalize())
    return { ...destination, position, orientation }
  }), [])
  const selected = markers.find(marker => marker.id === selectedDestination)

  useLayoutEffect(() => {
    const globe = earthGroup.current
    reportedArrival.current = false
    projectionTime.current = 0
    if (!selected || !globe) {
      transition.current = null
      return
    }

    const direct = directSelection.current
    directSelection.current = null

    if (direct?.id === selected.id && performance.now() < direct.expires) {
      reportedArrival.current = true
      transition.current = null
      arrival.current = 1
      idleElapsed.current = 0
      hasChangedDestination.current ||= selectedDestination !== initialDestination.current
      return
    }

    const start = globe.quaternion.clone()
    const from = selected.position.clone().normalize().applyQuaternion(start)
    const cameraDirection = camera.position.clone().normalize()
    // Keep the destination slightly above the centre of the view.
    const viewUp = new THREE.Vector3(0, 1, 0).applyQuaternion(camera.quaternion)
    const target = cameraDirection.clone().addScaledVector(viewUp, 0.12).normalize()
    const end = new THREE.Quaternion().setFromUnitVectors(from, target).multiply(start)

    hasChangedDestination.current ||= selectedDestination !== initialDestination.current
    const arc = from.angleTo(target) / Math.PI
    // North-up opening view. Explicit country links still fly to their marker.
    if (!hasChangedDestination.current && window.matchMedia('(min-width: 1021px)').matches
      && !new URLSearchParams(window.location.search).get('country')) {
      end.setFromEuler(new THREE.Euler(
        THREE.MathUtils.degToRad(44), -THREE.MathUtils.degToRad(90 + 96), 0, 'XYZ',
      ))
      start.copy(end)
    }
    const orbitSide = new THREE.Vector3(0, 1, 0).cross(cameraDirection).normalize()

    arrival.current = 0
    idleElapsed.current = 0
    transition.current = {
      start,
      end,
      cameraDirection,
      orbitSide,
      duration: hasChangedDestination.current
        ? THREE.MathUtils.lerp(1.85, 2.65, Math.sqrt(arc))
        : THREE.MathUtils.lerp(1.15, 1.55, Math.sqrt(arc)),
      elapsed: 0,
    }
  }, [selected, selectedDestination, camera])

  useFrame(({ clock }, delta) => {
    const globe = earthGroup.current
    const motion = transition.current

    if (cloudRef.current && !reducedMotion) {
      cloudRef.current.rotation.y += delta * 0.012
    }

    if (!globe) return
    if (!motion) {
      if (!reducedMotion) {
        idleElapsed.current = hoverLock.current
          ? Math.max(0, idleElapsed.current - delta * 8)
          : Math.min(1, idleElapsed.current + delta)
        const angle = delta * (Math.PI * 2 / 160) * THREE.MathUtils.smoothstep(idleElapsed.current, 0, 1)
        if (window.innerWidth >= 1021) globe.rotateY(angle)
        else globe.rotation.y -= angle
      }

      const distance = camera.position.length()
      if (distance !== DISTANCE) {
        const settled = Math.abs(distance - DISTANCE) < 0.001
        camera.position.setLength(settled || reducedMotion
          ? DISTANCE
          : THREE.MathUtils.damp(distance, DISTANCE, 5, delta))
      }
    } else {
      motion.elapsed += Math.min(delta, 0.1)
      const t = reducedMotion ? 1 : Math.min(1, motion.elapsed / motion.duration)
      const glide = smootherStep(t, 0, 1)

      globe.quaternion.slerpQuaternions(motion.start, motion.end, glide)
      // Ease the sideways camera arc to zero velocity at both ends.
      const orbitPhase = reducedMotion ? 0 : 0.13 * 16 * t ** 2 * (1 - t) ** 2
      camera.position.copy(motion.cameraDirection)
        .addScaledVector(motion.orbitSide, orbitPhase).setLength(DISTANCE)
      camera.lookAt(0, 0, 0)
      arrival.current = THREE.MathUtils.smoothstep(t, 0.68, 1)
      if (t === 1) {
        transition.current = null
        arrival.current = 1
      }
    }

    if (directSelection.current &&
        performance.now() < directSelection.current.expires) return

    if (!selected || transition.current) return
    if (clock.elapsedTime >= projectionTime.current) {
      projectionTime.current = clock.elapsedTime + 1 / 15
      markerNormal.copy(selected.position).normalize().applyQuaternion(globe.quaternion)
      screenPoint.copy(selected.position).applyQuaternion(globe.quaternion).addScaledVector(markerNormal, 0.025)
      cameraRay.copy(camera.position).sub(screenPoint)
      if (markerNormal.dot(cameraRay) <= 0) {
        onMarkerProjection?.()
      } else {
        camera.updateMatrixWorld()
        screenPoint.project(camera)
        onMarkerProjection?.((screenPoint.x + 1) / 2, (1 - screenPoint.y) / 2)
      }
    }

    if (!reportedArrival.current) {
      reportedArrival.current = true
      onArrival?.(selected.id)
    }
  })

  return (
    <>
      {/* Natural solar lighting: warm daylight, cool shadow fill. */}
      <ambientLight color="#b7d3ff" intensity={legacyDesktop ? 2.0 : 1.15} />

      {legacyDesktop && (
        <directionalLight
          position={[-10, 5, 18]}
          color="#e1efff"
          intensity={1.6}
        />
      )}
      <directionalLight
        position={[22, 13, 8]}
        color="#fff4df"
        intensity={3.1}
      />
      <directionalLight
        position={[-14, 5, -8]}
        color="#638ac8"
        intensity={1.1}
      />
      <group ref={earthGroup}>
      <mesh>
        <sphereGeometry args={[RADIUS, 96, 64]} />
        {legacyDesktop ? <LegacyEarthMaterial /> : (<meshStandardMaterial
          map={source}
          roughness={0.68}
          metalness={0.08}
          onBeforeCompile={(shader) => {
            shader.uniforms.coastlineMask = { value: coastlineMask }

            shader.fragmentShader =
              'uniform sampler2D coastlineMask;\n' + shader.fragmentShader

            shader.fragmentShader = shader.fragmentShader.replace(
              '#include <map_fragment>',
              `#include <map_fragment>
              float water = smoothstep(
                0.25, 0.75,
                texture2D(coastlineMask, vMapUv).r
              );
              vec3 sapphire = vec3(0.008, 0.045, 0.115);
              diffuseColor.rgb = mix(diffuseColor.rgb, sapphire, water * 0.85);`
            )
          }}
        />)}
      </mesh>
      <mesh ref={cloudRef}>
        <sphereGeometry args={[RADIUS * 1.018, 96, 64]} />
        {legacyDesktop ? <LegacyCloudMaterial /> : <CompactCloudMaterial />}
      </mesh>
      <DesktopAtmosphere />

{legacyDesktop ? (
  <PrecisionMarkers
    markers={markers}
    earthGroup={earthGroup}
    selectedDestination={selectedDestination}
    arrival={arrival}
    hoverLock={hoverLock}
    onSelect={id => {
      if (id !== selectedDestination) {
        directSelection.current = {
          id,
          expires: performance.now() + 5000
        }
      }
      transition.current = null
      idleElapsed.current = 0
      arrival.current = 1
      reportedArrival.current = true
      onSelectDestination?.(id, 'marker')
    }}
  />
) : markers.map(marker => (
  <DestinationMarker
    key={marker.id}
    marker={marker}
    selected={marker.id === selectedDestination}
    arrival={arrival}
    onSelect={onSelectDestination}
  />
))}

      </group>
      {legacyDesktop && !reducedMotion &&
          typeof window !== 'undefined' &&
          new URLSearchParams(window.location.search).get('mani') === '1' && (
          <Suspense fallback={null}>
            <ManiGlobe radius={RADIUS} />
          </Suspense>
        )}

        <OrbitControls makeDefault target={[0, 0, 0]} enablePan={false} enableZoom={false}
        enableDamping={false} autoRotate={false} rotateSpeed={0.65}
        minPolarAngle={0.025} maxPolarAngle={Math.PI - 0.025}
        onStart={() => {
          transition.current = null
          arrival.current = 1
        }} />
    </>
  )
}

export default function GlobeViewer(props: GlobeProps) {
  return (
    <div className="h-full w-full overflow-hidden active:cursor-grabbing" style={{ cursor: 'url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%2226%22%20height%3D%2226%22%20viewBox%3D%220%200%2040%2040%22%3E%0A%3Cpath%20d%3D%22M5%204L33%2022L21%2025L16%2037Z%22%20fill%3D%22%23d6aa58%22%20fill-opacity%3D%22.3%22%20stroke%3D%22%23f0ca86%22%20stroke-width%3D%221.8%22%20stroke-linejoin%3D%22round%22%2F%3E%0A%3Cpath%20d%3D%22M5%204L21%2025%22%20stroke%3D%22%23f0ca86%22%20stroke-width%3D%22.9%22%2F%3E%0A%3C%2Fsvg%3E") 3 3, pointer' }}
      role="region" aria-label="Interactive Earth. Drag to rotate; use the Destination Index to browse places.">
      <Canvas frameloop="always" dpr={[1, 1.5]}
        camera={{ position: [0, 0, DISTANCE], fov: 42, near: 0.1, far: 100 }}
        gl={{ antialias: true, alpha: true, powerPreference: 'low-power' }}>
        <Suspense fallback={null}><Earth {...props} /></Suspense>
      </Canvas>
    </div>
  )
}
