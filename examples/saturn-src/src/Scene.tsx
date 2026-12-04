import type React from 'react'
import * as THREE from 'three'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { easing } from 'maath'
import { planetFragment, planetVertex, ringFragment, ringVertex } from './shaders'

export type SceneId = 'hero' | 'facts' | 'rings' | 'moons' | 'age' | 'cassini'
export type Anchor = { ref: React.RefObject<HTMLElement | null>; local: [number, number, number] }

const TILT = new THREE.Euler(0.42, 0, -0.36)                 // rings opened toward us, 26.7° axial tilt read as a lean
const SUN = new THREE.Vector3(6, 3.0, 2.2).normalize()
const ACCENT = new THREE.Color('#E9B86A')

type Shot = { pos: [number, number, number]; target: [number, number, number] }
const SHOTS: Record<SceneId, { wide: Shot; narrow: Shot }> = {
  hero:    { wide: { pos: [0, 1.1, 10.4], target: [-2.3, 0.1, 0] },   narrow: { pos: [0, 1.2, 12], target: [0, -1.6, 0] } },
  facts:   { wide: { pos: [-0.6, 2.2, 13], target: [0, -1.9, 0] }, narrow: { pos: [0, 2.6, 13], target: [0, -3.2, 0] } },
  rings:   { wide: { pos: [4.6, 3.3, 5.4], target: [-0.6, -0.1, 0.4] }, narrow: { pos: [4.6, 4.4, 6.8], target: [0, -1.8, 0] } },
  moons:   { wide: { pos: [0, 2.6, 15], target: [3.8, 0.2, 0] },     narrow: { pos: [0, 3, 17], target: [0, -3.4, 0] } },
  age:     { wide: { pos: [0.6, 8.0, 2.8], target: [-2.4, 0, 0.2] },  narrow: { pos: [0.4, 10.5, 3.2], target: [0, 0, 2.4] } },
  cassini: { wide: { pos: [2.3, 0.32, 3.1], target: [-0.2, -0.75, 0] }, narrow: { pos: [1.9, 0.3, 2.9], target: [-0.4, 0.9, -1.2] } },
}

function Saturn({ highlight, still, anchors, yaw }: { highlight: [number, number] | null; still: boolean; anchors: Anchor[]; yaw: React.RefObject<number> }) {
  const spin = useRef<THREE.Group>(null!)
  const body = useRef<THREE.Group>(null!)
  const camera = useThree((s) => s.camera)

  const uniforms = useMemo(() => ({
    uSun: { value: SUN.clone() },
    uRingN: { value: new THREE.Vector3(0, 1, 0) },
    uCam: { value: new THREE.Vector3() },
    uSpin: { value: 0 },
    uHl: { value: new THREE.Vector2(0, 0) },
    uHlOn: { value: 0 },
    uAccent: { value: ACCENT },
  }), [])

  const planetMat = useMemo(() => new THREE.ShaderMaterial({ vertexShader: planetVertex, fragmentShader: planetFragment, uniforms }), [uniforms])
  const ringMat = useMemo(() => new THREE.ShaderMaterial({
    vertexShader: ringVertex, fragmentShader: ringFragment, uniforms,
    transparent: true, side: THREE.DoubleSide, depthWrite: false,
  }), [uniforms])
  const ringGeo = useMemo(() => new THREE.RingGeometry(1.1, 2.34, 512, 1), [])

  const world = useMemo(() => new THREE.Vector3(), [])
  const q = useMemo(() => new THREE.Quaternion(), [])
  const hlTarget = useRef(new THREE.Vector2())

  useFrame((state, delta) => {
    easing.damp(spin.current.rotation, 'y', yaw.current, still ? 0.0001 : 0.6, delta)
    if (!still) uniforms.uSpin.value += delta * 0.045
    body.current.getWorldQuaternion(q)
    uniforms.uRingN.value.set(0, 1, 0).applyQuaternion(q)
    uniforms.uCam.value.copy(camera.position)

    if (highlight) hlTarget.current.set(highlight[0], highlight[1])
    uniforms.uHl.value.copy(hlTarget.current)
    easing.damp(uniforms.uHlOn, 'value', highlight ? 1 : 0, still ? 0.0001 : 0.35, delta)

    for (const a of anchors) {
      const el = a.ref.current
      if (!el) continue
      world.set(...a.local)
      body.current.localToWorld(world)
      const facing = world.clone().normalize().dot(camera.position.clone().sub(world).normalize())
      world.project(state.camera)
      const x = (world.x + 1) / 2 * state.size.width
      const y = (1 - world.y) / 2 * state.size.height
      const flip = x > state.size.width * 0.62
      el.dataset.side = flip ? 'left' : 'right'
      el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)${flip ? ' translateX(-100%)' : ''}`
      el.dataset.visible = world.z < 1 && facing > -0.15 && x > 24 && x < state.size.width - 24 && y > 90 && y < state.size.height - 24 ? 'true' : 'false'
    }
  })

  return (
    <group ref={spin}>
      <group ref={body} rotation={TILT}>
        <mesh material={planetMat} scale={[1, 0.902, 1]}>
          <sphereGeometry args={[1, 160, 120]} />
        </mesh>
        <mesh geometry={ringGeo} material={ringMat} rotation-x={-Math.PI / 2} renderOrder={1} />
      </group>
    </group>
  )
}

function Stars() {
  const geo = useMemo(() => {
    const n = 1400
    const pos = new Float32Array(n * 3)
    const col = new Float32Array(n * 3)
    let seed = 7
    const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647
    for (let i = 0; i < n; i++) {
      const u = rand() * 2 - 1, t = rand() * Math.PI * 2, r = 90
      const s = Math.sqrt(1 - u * u)
      pos.set([r * s * Math.cos(t), r * u, r * s * Math.sin(t)], i * 3)
      const b = 0.25 + Math.pow(rand(), 3) * 0.75
      const warm = rand()
      col.set([b * (0.9 + warm * 0.1), b * 0.95, b * (1 - warm * 0.12)], i * 3)
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    g.setAttribute('color', new THREE.BufferAttribute(col, 3))
    return g
  }, [])
  return (
    <points geometry={geo}>
      <pointsMaterial size={1.6} sizeAttenuation={false} vertexColors transparent depthWrite={false} />
    </points>
  )
}

function CameraRig({ scene, still }: { scene: SceneId; still: boolean }) {
  const look = useRef(new THREE.Vector3(-2.1, 0.1, 0))
  const pos = useMemo(() => new THREE.Vector3(), [])
  const target = useMemo(() => new THREE.Vector3(), [])
  useFrame((state, delta) => {
    const wide = state.size.width / state.size.height > 1.05
    const shot = wide ? SHOTS[scene].wide : SHOTS[scene].narrow
    pos.set(...shot.pos)
    target.set(...shot.target)
    if (!still) { pos.x += state.pointer.x * 0.35; pos.y += state.pointer.y * 0.2 }
    const t = still ? 0.0001 : 0.9
    easing.damp3(state.camera.position, pos, t, delta)
    easing.damp3(look.current, target, t, delta)
    state.camera.lookAt(look.current)
  })
  return null
}

// Drag anywhere on the open sky to turn the planet.
function useDrag(yaw: React.RefObject<number>) {
  const gl = useThree((s) => s.gl)
  useEffect(() => {
    const el = gl.domElement
    let x0: number | null = null
    const down = (e: PointerEvent) => { x0 = e.clientX; el.setPointerCapture(e.pointerId); el.classList.add('dragging') }
    const move = (e: PointerEvent) => { if (x0 === null) return; yaw.current += (e.clientX - x0) * 0.006; x0 = e.clientX }
    const up = () => { x0 = null; el.classList.remove('dragging') }
    el.addEventListener('pointerdown', down)
    el.addEventListener('pointermove', move)
    el.addEventListener('pointerup', up)
    el.addEventListener('pointercancel', up)
    return () => { el.removeEventListener('pointerdown', down); el.removeEventListener('pointermove', move); el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up) }
  }, [gl, yaw])
}

function Drag({ yaw }: { yaw: React.RefObject<number> }) { useDrag(yaw); return null }

export default function Scene({ scene, highlight, still, anchors }: { scene: SceneId; highlight: [number, number] | null; still: boolean; anchors: Anchor[] }) {
  const yaw = useRef(0.4)
  const [dpr, setDpr] = useState(1.5)
  useEffect(() => { setDpr(Math.min(window.devicePixelRatio || 1, 2)) }, [])
  return (
    <Canvas
      dpr={dpr}
      frameloop="always"
      camera={{ position: [0, 0.9, 8.6], fov: 32, near: 0.05, far: 200 }}
      gl={{ antialias: true, alpha: true }}
      onCreated={({ gl }) => { gl.toneMapping = THREE.NeutralToneMapping; gl.toneMappingExposure = 1.05; gl.setClearColor(0x000000, 0) }}
    >
      <Stars />
      <Saturn highlight={highlight} still={still} anchors={anchors} yaw={yaw} />
      <CameraRig scene={scene} still={still} />
      <Drag yaw={yaw} />
    </Canvas>
  )
}
