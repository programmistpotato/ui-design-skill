import type React from 'react'
import * as THREE from 'three'
import { useEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { ContactShadows, Environment, Lightformer, RoundedBox } from '@react-three/drei'
import { easing } from 'maath'
import type { PartId, Variant } from './data'

export type SceneId = 'hero' | 'inside' | 'light' | 'specs' | 'buy'
export type LightMode = 'glow' | 'beat' | 'off'
export type Live = { scene: SceneId; explode: number }
export type Anchor = { id: PartId; ref: React.RefObject<HTMLElement | null> }

const TOP = 0.86      // the flat top of the sphere, where the aluminium cap sits
const BOTTOM = -0.82  // the flat bottom, where the base sits

// Resting height and how far each part travels when the sphere comes apart.
const STACK = {
  cap:      { y: TOP + 0.035, travel: 2.15 },
  ring:     { y: TOP + 0.005, travel: 1.9 },
  upper:    { y: 0, travel: 1.45 },
  tweeters: { y: 0.24, travel: 0.72 },
  battery:  { y: -0.06, travel: 0.02 },
  woofer:   { y: -0.46, travel: -0.74 },
  lower:    { y: 0, travel: -1.35 },
  base:     { y: BOTTOM - 0.04, travel: -1.95 },
}
const LABEL_AT: Record<PartId, [keyof typeof STACK, number, number]> = {
  cap: ['cap', 0.52, 0.03], ring: ['ring', 0.55, 0], tweeters: ['tweeters', 0.86, 0],
  battery: ['battery', 0.42, 0.06], woofer: ['woofer', 0.56, -0.05], base: ['base', 0.52, 0],
}

type Shot = { pos: [number, number, number]; target: [number, number, number] }
const SHOTS: Record<SceneId, { wide: Shot; narrow: Shot }> = {
  hero:   { wide: { pos: [0, 1.5, 8.8], target: [0, 1.02, 0] },  narrow: { pos: [0, 1.2, 15], target: [0, 0.5, 0] } },
  inside: { wide: { pos: [0.6, 0.7, 12.8], target: [-2.8, 0.3, 0] }, narrow: { pos: [0.4, 0.6, 14.5], target: [0, -0.6, 0] } },
  light:  { wide: { pos: [2.4, 5.0, 6.0], target: [-1.9, 0.1, 0.3] }, narrow: { pos: [1.6, 5.0, 4.4], target: [0, -0.6, 0] } },
  specs:  { wide: { pos: [0, 1.4, 11], target: [0, -2.3, 0] },     narrow: { pos: [0, 1.4, 13], target: [0, -3.4, 0] } },
  buy:    { wide: { pos: [0, 0.7, 7.4], target: [2.3, 0.05, 0] }, narrow: { pos: [0, 0.8, 9.8], target: [0, -1.4, 0] } },
}

// A knitted fabric as a normal map, drawn once.
function useKnitNormal() {
  return useMemo(() => {
    const n = 64
    const h = (x: number, y: number) => {
      const u = (x / n) * Math.PI * 2 * 4, v = (y / n) * Math.PI * 2 * 4
      return Math.sin(u + Math.sin(v) * 0.9) * 0.5 + Math.sin(v * 2) * 0.25
    }
    const data = new Uint8Array(n * n * 4)
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const dx = h(x + 1, y) - h(x - 1, y), dy = h(x, y + 1) - h(x, y - 1)
      const v = new THREE.Vector3(-dx * 2.2, -dy * 2.2, 1).normalize()
      const i = (y * n + x) * 4
      data[i] = (v.x * 0.5 + 0.5) * 255; data[i + 1] = (v.y * 0.5 + 0.5) * 255; data[i + 2] = (v.z * 0.5 + 0.5) * 255; data[i + 3] = 255
    }
    const tex = new THREE.DataTexture(data, n, n)
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping
    tex.repeat.set(40, 16)
    tex.anisotropy = 8
    tex.generateMipmaps = true
    tex.minFilter = THREE.LinearMipmapLinearFilter
    tex.magFilter = THREE.LinearFilter
    tex.needsUpdate = true
    return tex
  }, [])
}

function shellGeometry(from: number, to: number) {
  const pts: THREE.Vector2[] = []
  const a0 = Math.asin(from), a1 = Math.asin(to)
  for (let i = 0; i <= 64; i++) {
    const a = a0 + (a1 - a0) * (i / 64)
    pts.push(new THREE.Vector2(Math.cos(a), Math.sin(a)))
  }
  return new THREE.LatheGeometry(pts, 160)
}

function Orb({ variant, mode, live, still, anchors, yaw }: { variant: Variant; mode: LightMode; live: React.RefObject<Live>; still: boolean; anchors: Anchor[]; yaw: React.RefObject<number> }) {
  const group = useRef<THREE.Group>(null!)
  const spin = useRef<THREE.Group>(null!)
  const refs = useRef<Partial<Record<keyof typeof STACK, THREE.Object3D | null>>>({})
  const explode = useRef(0)
  const camera = useThree((s) => s.camera)
  const knit = useKnitNormal()

  const fabric = useMemo(() => new THREE.MeshPhysicalMaterial({ color: variant.fabric, roughness: 0.9, sheen: 0.6, sheenRoughness: 0.7, sheenColor: new THREE.Color(variant.sheen), normalMap: knit, normalScale: new THREE.Vector2(0.32, 0.32) }), [knit]) // eslint-disable-line react-hooks/exhaustive-deps
  const cap = useMemo(() => new THREE.MeshPhysicalMaterial({ color: variant.cap, metalness: 0.85, roughness: 0.3, clearcoat: 0.4, clearcoatRoughness: 0.2 }), []) // eslint-disable-line react-hooks/exhaustive-deps
  const light = useMemo(() => new THREE.MeshStandardMaterial({ color: '#ffffff', emissive: new THREE.Color(variant.light), emissiveIntensity: 2, roughness: 0.3 }), []) // eslint-disable-line react-hooks/exhaustive-deps
  const dark = useMemo(() => new THREE.MeshStandardMaterial({ color: '#1E1F22', roughness: 0.62, metalness: 0.1 }), [])
  const paper = useMemo(() => new THREE.MeshStandardMaterial({ color: '#2A2A2D', roughness: 0.9 }), [])
  const chrome = useMemo(() => new THREE.MeshStandardMaterial({ color: '#C9CBD0', roughness: 0.18, metalness: 1 }), [])
  const rubber = useMemo(() => new THREE.MeshStandardMaterial({ color: '#26272A', roughness: 0.95 }), [])
  const cell = useMemo(() => new THREE.MeshStandardMaterial({ color: '#2E3746', roughness: 0.5, metalness: 0.2 }), [])

  const upperGeo = useMemo(() => shellGeometry(0, TOP), [])
  const lowerGeo = useMemo(() => shellGeometry(BOTTOM, 0), [])
  const coneGeo = useMemo(() => new THREE.LatheGeometry([new THREE.Vector2(0.06, 0.02), new THREE.Vector2(0.2, -0.04), new THREE.Vector2(0.46, -0.16), new THREE.Vector2(0.5, -0.17)], 96), [])
  const fabColor = useMemo(() => new THREE.Color(), [])
  const capColor = useMemo(() => new THREE.Color(), [])
  const lightColor = useMemo(() => new THREE.Color(), [])
  const tmp = useMemo(() => new THREE.Vector3(), [])

  useEffect(() => {
    fabColor.set(variant.fabric); capColor.set(variant.cap); lightColor.set(variant.light)
    fabric.sheenColor.set(variant.sheen)
  }, [variant, fabColor, capColor, lightColor, fabric])

  useFrame((state, delta) => {
    const s = still ? 0.0001 : 0.35
    easing.dampC(fabric.color, fabColor, s, delta)
    easing.dampC(cap.color, capColor, s, delta)
    easing.dampC(light.emissive, lightColor, s, delta)
    const t = state.clock.elapsedTime
    const glow = mode === 'off' ? 0 : mode === 'beat' && !still ? 1.2 + Math.pow(Math.max(0, Math.sin(t * Math.PI * 2)), 6) * 4 : 2.2
    easing.damp(light, 'emissiveIntensity', glow, mode === 'beat' ? 0.04 : 0.3, delta)

    const target = live.current.scene === 'inside' ? live.current.explode : 0
    explode.current = still ? target : THREE.MathUtils.damp(explode.current, target, 6, delta)
    const e = explode.current
    for (const [k, v] of Object.entries(STACK)) {
      const o = refs.current[k as keyof typeof STACK]
      if (o) o.position.y = v.y + v.travel * e
    }

    const idle = live.current.scene === 'hero' || live.current.scene === 'buy'
    if (!still && idle) yaw.current += delta * 0.18
    easing.damp(spin.current.rotation, 'y', yaw.current, still ? 0.0001 : 0.5, delta)

    for (const a of anchors) {
      const el = a.ref.current
      if (!el) continue
      const [part, r, dy] = LABEL_AT[a.id]
      const st = STACK[part]
      tmp.set(r, st.y + st.travel * e + dy, 0)
      group.current.localToWorld(tmp)
      tmp.project(state.camera)
      const x = (tmp.x + 1) / 2 * state.size.width, y = (1 - tmp.y) / 2 * state.size.height
      el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`
      el.dataset.visible = e > 0.55 && live.current.scene === 'inside' ? 'true' : 'false'
    }
    void camera
  })

  const set = (k: keyof typeof STACK) => (o: THREE.Object3D | null) => { refs.current[k] = o }
  const capR = Math.sqrt(1 - TOP * TOP)
  const baseR = Math.sqrt(1 - BOTTOM * BOTTOM)

  return (
    <group ref={group}>
      <group ref={spin}>
        <mesh ref={set('upper')} geometry={upperGeo} material={fabric} castShadow />
        <mesh ref={set('lower')} geometry={lowerGeo} material={fabric} castShadow />
        <group ref={set('cap')}>
          <mesh material={cap}><cylinderGeometry args={[capR - 0.03, capR - 0.01, 0.07, 96]} /></mesh>
          <mesh material={dark} position={[0.17, 0.036, 0]}><boxGeometry args={[0.09, 0.004, 0.018]} /></mesh>
          <mesh material={dark} position={[-0.17, 0.036, 0]}><boxGeometry args={[0.09, 0.004, 0.018]} /></mesh>
          <mesh material={dark} position={[-0.17, 0.036, 0]}><boxGeometry args={[0.018, 0.004, 0.09]} /></mesh>
          <mesh material={dark} position={[0, 0.036, 0]}><cylinderGeometry args={[0.035, 0.035, 0.004, 32]} /></mesh>
        </group>
        <mesh ref={set('ring')} material={light} rotation-x={Math.PI / 2}><torusGeometry args={[capR - 0.005, 0.016, 16, 128]} /></mesh>
        <group ref={set('tweeters')}>
          <mesh material={dark} rotation-x={Math.PI / 2}><torusGeometry args={[0.7, 0.035, 12, 96]} /></mesh>
          {Array.from({ length: 5 }, (_, i) => {
            const a = (i / 5) * Math.PI * 2
            return (
              <group key={i} position={[Math.cos(a) * 0.74, 0, Math.sin(a) * 0.74]} rotation={[0, -a, 0]}>
                <mesh material={dark} rotation-z={Math.PI / 2}><cylinderGeometry args={[0.1, 0.1, 0.12, 32]} /></mesh>
                <mesh material={chrome} position={[0.07, 0, 0]} scale={[0.5, 1, 1]}><sphereGeometry args={[0.065, 24, 16]} /></mesh>
              </group>
            )
          })}
        </group>
        <group ref={set('battery')}>
          <RoundedBox args={[0.78, 0.22, 0.42]} radius={0.05} smoothness={4} material={cell} />
          <mesh position={[0, 0, 0.212]}><planeGeometry args={[0.5, 0.06]} /><meshStandardMaterial color="#E9B86A" roughness={0.6} /></mesh>
        </group>
        <group ref={set('woofer')} rotation-x={Math.PI}>
          <mesh geometry={coneGeo} material={paper} />
          <mesh material={rubber} position={[0, -0.17, 0]} rotation-x={Math.PI / 2}><torusGeometry args={[0.5, 0.035, 16, 96]} /></mesh>
          <mesh material={chrome} position={[0, 0.03, 0]} scale={[1, 0.5, 1]}><sphereGeometry args={[0.09, 32, 16]} /></mesh>
          <mesh material={chrome} position={[0, 0.12, 0]}><cylinderGeometry args={[0.2, 0.2, 0.14, 48]} /></mesh>
        </group>
        <mesh ref={set('base')} material={rubber}><cylinderGeometry args={[baseR - 0.02, baseR - 0.08, 0.08, 96]} /></mesh>
      </group>
    </group>
  )
}

function CameraRig({ live, still }: { live: React.RefObject<Live>; still: boolean }) {
  const look = useRef(new THREE.Vector3(0, 1.05, 0))
  const pos = useMemo(() => new THREE.Vector3(), [])
  const target = useMemo(() => new THREE.Vector3(), [])
  useFrame((state, delta) => {
    const wide = state.size.width / state.size.height > 1.05
    const shot = wide ? SHOTS[live.current.scene].wide : SHOTS[live.current.scene].narrow
    pos.set(...shot.pos); target.set(...shot.target)
    if (!still) { pos.x += state.pointer.x * 0.4; pos.y += state.pointer.y * 0.25 }
    const t = still ? 0.0001 : 0.8
    easing.damp3(state.camera.position, pos, t, delta)
    easing.damp3(look.current, target, t, delta)
    state.camera.lookAt(look.current)
  })
  return null
}

function Drag({ yaw }: { yaw: React.RefObject<number> }) {
  const gl = useThree((s) => s.gl)
  useEffect(() => {
    const el = gl.domElement
    let x0: number | null = null
    const down = (e: PointerEvent) => { x0 = e.clientX; el.setPointerCapture(e.pointerId); el.classList.add('dragging') }
    const move = (e: PointerEvent) => { if (x0 === null) return; yaw.current += (e.clientX - x0) * 0.008; x0 = e.clientX }
    const up = () => { x0 = null; el.classList.remove('dragging') }
    el.addEventListener('pointerdown', down); el.addEventListener('pointermove', move)
    el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up)
    return () => { el.removeEventListener('pointerdown', down); el.removeEventListener('pointermove', move); el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up) }
  }, [gl, yaw])
  return null
}

function Floor({ live }: { live: React.RefObject<Live> }) {
  const g = useRef<THREE.Group>(null!)
  useFrame((_, delta) => {
    const e = live.current.scene === 'inside' ? live.current.explode : 0
    easing.damp(g.current.position, 'y', BOTTOM - 0.085 - 1.95 * e, 0.25, delta)
  })
  return (
    <group ref={g}>
      <ContactShadows opacity={0.42} scale={6} blur={2.6} far={2.5} resolution={512} color="#2A2420" />
    </group>
  )
}

export default function Scene({ variant, mode, live, still, anchors }: { variant: Variant; mode: LightMode; live: React.RefObject<Live>; still: boolean; anchors: Anchor[] }) {
  const yaw = useRef(-0.5)
  return (
    <Canvas
      dpr={[1, 2]}
      camera={{ position: [0, 1.1, 7.6], fov: 30, near: 0.1, far: 100 }}
      gl={{ antialias: true, alpha: true }}
      onCreated={({ gl }) => { gl.toneMapping = THREE.AgXToneMapping; gl.toneMappingExposure = 1.15; gl.setClearColor(0x000000, 0) }}
    >
      <Environment resolution={256}>
        <Lightformer form="rect" intensity={2.4} position={[0, 5, 2]} rotation-x={Math.PI / 2} scale={[8, 6, 1]} />
        <Lightformer form="rect" intensity={1.6} position={[-5, 1.5, 2]} rotation-y={Math.PI / 2} scale={[6, 3, 1]} />
        <Lightformer form="rect" intensity={1.1} color="#FFF3E6" position={[5, 1, -1]} rotation-y={-Math.PI / 2} scale={[6, 3, 1]} />
        <Lightformer form="ring" intensity={0.8} position={[0, 1, -6]} scale={4} />
      </Environment>
      <ambientLight intensity={0.15} />
      <Orb variant={variant} mode={mode} live={live} still={still} anchors={anchors} yaw={yaw} />
      <Floor live={live} />
      <CameraRig live={live} still={still} />
      <Drag yaw={yaw} />
    </Canvas>
  )
}
