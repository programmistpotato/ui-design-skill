import type React from 'react'
import * as THREE from 'three'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Environment, Lightformer, Line, RoundedBox } from '@react-three/drei'
import { easing } from 'maath'
import type { Line2 } from 'three/addons/lines/Line2.js'
import type { PlaceId } from './data'

type Vec2 = [number, number]
type Part = { p: Vec2; s: [number, number, number] } // centre on the ground, size w h d

const BUILDINGS: { id: PlaceId; parts: Part[] }[] = [
  { id: 'main', parts: [{ p: [-0.8, -0.8], s: [4.6, 2.4, 2.0] }, { p: [1.2, 1.1], s: [1.6, 1.8, 2.4] }] },
  { id: 'emergency', parts: [{ p: [4.0, -1.4], s: [2.2, 0.9, 2.4] }] },
  { id: 'maternity', parts: [{ p: [-4.6, -1.4], s: [2.0, 1.5, 2.4] }] },
  { id: 'outpatient', parts: [{ p: [-4.2, 2.5], s: [2.6, 1.2, 1.8] }] },
  { id: 'imaging', parts: [{ p: [-0.6, -2.6], s: [2.2, 0.6, 1.0] }] },
]

// Where each route ends (the entrance) and how you get there from the gate.
const ENTRANCE: Record<PlaceId, { pin: Vec2; route: Vec2[]; focus: [number, number, number]; label: string }> = {
  emergency: { pin: [5.22, -1.4], route: [[6.3, 5.4], [6.3, -1.4], [5.3, -1.4]], focus: [4.4, 0.4, -1.2], label: 'Entrance E' },
  main: { pin: [2.1, 0.5], route: [[2.55, 5.4], [2.55, 0.5], [2.15, 0.5]], focus: [0.4, 0.9, -0.2], label: 'Entrance A' },
  outpatient: { pin: [-4.2, 3.5], route: [[2.55, 5.4], [2.55, 4.4], [-4.2, 4.4], [-4.2, 3.55]], focus: [-3.6, 0.5, 2.8], label: 'Entrance C' },
  maternity: { pin: [-5.7, -1.4], route: [[2.55, 5.4], [-6.3, 5.4], [-6.3, -1.4], [-5.75, -1.4]], focus: [-4.9, 0.6, -0.8], label: 'Entrance M' },
  imaging: { pin: [0.62, -2.6], route: [[2.55, 5.4], [2.55, -2.6], [0.66, -2.6]], focus: [0.2, 0.3, -2.2], label: 'Entrance I' },
  parking: { pin: [4.1, 3.72], route: [[2.55, 5.4], [2.55, 4.6], [4.1, 4.6], [4.1, 3.75]], focus: [3.9, 0.4, 3.0], label: 'P1 entrance' },
}

const FOV = 28
const OVERVIEW = { target: new THREE.Vector3(0, -0.48, 0.45), offset: new THREE.Vector3(7.6, 8.8, 10.6) }
const BASE = new THREE.Color('#f8f8fa')
const HOVER = new THREE.Color('#eef1ff')
const PICKED = new THREE.Color('#d3ddff')
const ACCENT = '#1f4fff'
const DECK = new THREE.Color('#e6e8ed')

function useIntro(still: boolean) {
  // Buildings rise once, staggered, like a model being set on the table.
  const start = useRef<number | null>(null)
  return (index: number, now: number) => {
    if (still) return 1
    if (start.current === null) start.current = now
    const t = Math.min(1, Math.max(0, (now - start.current - index * 0.12) / 0.9))
    return 1 - Math.pow(1 - t, 3)
  }
}

function Building({ id, parts, index, selected, onSelect, still }: { id: PlaceId; parts: Part[]; index: number; selected: boolean; onSelect: (id: PlaceId) => void; still: boolean }) {
  const group = useRef<THREE.Group>(null!)
  const [hovered, setHovered] = useState(false)
  const wall = useMemo(() => new THREE.MeshStandardMaterial({ color: BASE.clone(), roughness: 0.55 }), [])
  const glass = useMemo(() => new THREE.MeshStandardMaterial({ color: '#9fb0dc', roughness: 0.18, metalness: 0.3 }), [])
  const roof = useMemo(() => new THREE.MeshStandardMaterial({ color: '#f5f7fb', roughness: 0.7 }), [])
  const intro = useIntro(still)

  useFrame((state, delta) => {
    group.current.scale.y = Math.max(0.001, intro(index, state.clock.elapsedTime))
    easing.dampC(wall.color, selected ? PICKED : hovered ? HOVER : BASE, still ? 0.001 : 0.22, delta)
  })
  useEffect(() => () => { document.body.style.cursor = '' }, [])

  return (
    <group
      ref={group}
      onClick={(e) => { e.stopPropagation(); onSelect(id) }}
      onPointerOver={(e) => { e.stopPropagation(); setHovered(true); document.body.style.cursor = 'pointer' }}
      onPointerOut={() => { setHovered(false); document.body.style.cursor = '' }}
    >
      {parts.map(({ p: [x, z], s: [w, h, d] }, i) => {
        const floors = Math.max(1, Math.floor((h - 0.52) / 0.6) + 1) // glass bands stay below the roof
        return (
          <group key={i} position={[x, 0, z]}>
            <RoundedBox args={[w, h, d]} radius={0.04} smoothness={3} position={[0, h / 2, 0]} material={wall} castShadow receiveShadow />
            {Array.from({ length: floors }, (_, f) => (
              <mesh key={f} position={[0, f * 0.6 + 0.34, 0]} material={glass} castShadow>
                <boxGeometry args={[w + 0.014, 0.15, d + 0.014]} />
              </mesh>
            ))}
            <mesh position={[0, h + 0.02, 0]} material={roof} receiveShadow>
              <boxGeometry args={[w - 0.14, 0.04, d - 0.14]} />
            </mesh>
          </group>
        )
      })}
      {id === 'main' && (
        <group position={[-2.2, 2.45, -0.8]}>
          <mesh receiveShadow><cylinderGeometry args={[0.58, 0.58, 0.04, 48]} /><meshStandardMaterial color="#e3e6ee" roughness={0.6} /></mesh>
          <mesh position={[0, 0.025, 0]} rotation-x={-Math.PI / 2}><ringGeometry args={[0.38, 0.44, 48]} /><meshStandardMaterial color="#ffffff" /></mesh>
          {[-0.13, 0.13].map((x) => (
            <mesh key={x} position={[x, 0.028, 0]}><boxGeometry args={[0.05, 0.008, 0.38]} /><meshBasicMaterial color="#ffffff" /></mesh>
          ))}
          <mesh position={[0, 0.028, 0]}><boxGeometry args={[0.26, 0.008, 0.05]} /><meshBasicMaterial color="#ffffff" /></mesh>
        </group>
      )}
      {id === 'emergency' && (
        <group>
          <mesh position={[5.45, 0.56, -1.4]} castShadow receiveShadow><boxGeometry args={[0.62, 0.05, 1.3]} /><meshStandardMaterial color="#ffffff" roughness={0.5} /></mesh>
          {[-1.95, -0.85].map((z) => (
            <mesh key={z} position={[5.7, 0.28, z]} castShadow><cylinderGeometry args={[0.025, 0.025, 0.56, 12]} /><meshStandardMaterial color="#d3d7e0" /></mesh>
          ))}
          {/* The one red object on the campus: the emergency sign. */}
          <mesh position={[5.12, 0.72, -1.4]}><boxGeometry args={[0.03, 0.18, 0.9]} /><meshStandardMaterial color="#e5352b" emissive="#e5352b" emissiveIntensity={0.25} /></mesh>
        </group>
      )}
    </group>
  )
}

function Parking({ selected, onSelect, index, still }: { selected: boolean; onSelect: (id: PlaceId) => void; index: number; still: boolean }) {
  const group = useRef<THREE.Group>(null!)
  const deck = useMemo(() => new THREE.MeshStandardMaterial({ color: '#e6e8ed', roughness: 0.7 }), [])
  const intro = useIntro(still)
  useFrame((state, delta) => {
    group.current.scale.y = Math.max(0.001, intro(index, state.clock.elapsedTime))
    easing.dampC(deck.color, selected ? PICKED : DECK, still ? 0.001 : 0.22, delta)
  })
  return (
    <group ref={group} position={[4.1, 0, 2.6]} onClick={(e) => { e.stopPropagation(); onSelect('parking') }}>
      {[0.03, 0.33, 0.63, 0.93].map((y) => (
        <mesh key={y} position={[0, y, 0]} material={deck} castShadow receiveShadow><boxGeometry args={[2.2, 0.06, 2.0]} /></mesh>
      ))}
      {[[-1.02, -0.92], [1.02, -0.92], [-1.02, 0.92], [1.02, 0.92]].map(([x, z]) => (
        <mesh key={`${x}${z}`} position={[x, 0.47, z]} castShadow><boxGeometry args={[0.08, 0.94, 0.08]} /><meshStandardMaterial color="#d3d7e0" /></mesh>
      ))}
      <mesh position={[-0.8, 0.55, -0.7]} castShadow><boxGeometry args={[0.42, 1.1, 0.42]} /><meshStandardMaterial color="#f3f2ee" roughness={0.85} /></mesh>
    </group>
  )
}

const TREES: Vec2[] = [[-6.9, 3.8], [-6.6, 4.6], [-5.9, 3.9], [-2.4, 3.9], [-1.6, 4.7], [-0.9, 3.9], [0.4, 4.7], [7.2, -4.5], [7.3, -3.2], [7.2, 0.5], [7.3, 1.8], [7.2, 3.1], [-6.9, -3.6], [-3.0, -3.9]]

function Trees() {
  return (
    <group>
      {TREES.map(([x, z], i) => (
        <group key={i} position={[x, 0, z]} scale={0.85 + ((i * 37) % 10) / 30}>
          <mesh position={[0, 0.14, 0]} castShadow><cylinderGeometry args={[0.035, 0.05, 0.28, 8]} /><meshStandardMaterial color="#b6a995" roughness={1} /></mesh>
          <mesh position={[0, 0.46, 0]} castShadow><icosahedronGeometry args={[0.3, 1]} /><meshStandardMaterial color="#b3cfc0" roughness={0.8} flatShading /></mesh>
        </group>
      ))}
    </group>
  )
}

function Ground() {
  const flat = (x: number, z: number, w: number, d: number, color: string, y = 0.004) => (
    <mesh position={[x, y, z]} rotation-x={-Math.PI / 2} receiveShadow>
      <planeGeometry args={[w, d]} />
      <meshStandardMaterial color={color} roughness={1} />
    </mesh>
  )
  return (
    <group>
      <RoundedBox args={[16.4, 0.28, 12.1]} radius={0.12} smoothness={3} position={[0, -0.15, 0.2]} castShadow receiveShadow>
        <meshStandardMaterial color="#f0f2f7" roughness={0.88} />
      </RoundedBox>
      {flat(-2.1, 4.25, 9.6, 1.6, '#e3efe8')}
      {flat(-2.1, 4.4, 9.6, 0.16, '#f7f8fa', 0.006)}
      {flat(6.3, -0.1, 1.1, 11.6, '#e1e4ea', 0.006)}
      {flat(0, 5.4, 15.8, 1.0, '#e1e4ea', 0.007)}
      {flat(2.55, 1.1, 0.6, 8.6, '#e6e9ee', 0.006)}
      {flat(-6.3, 2.0, 0.5, 6.8, '#f4f5f8', 0.006)}
      {[5.02, 5.2, 5.38, 5.56, 5.74].map((z) => (
        <mesh key={z} position={[2.55, 0.01, z]} rotation-x={-Math.PI / 2}>
          <planeGeometry args={[0.5, 0.09]} />
          <meshStandardMaterial color="#ffffff" roughness={1} />
        </mesh>
      ))}
      <mesh position={[0, -0.32, 0]} rotation-x={-Math.PI / 2} receiveShadow>
        <planeGeometry args={[60, 60]} />
        <shadowMaterial transparent opacity={0.14} />
      </mesh>
    </group>
  )
}

function Route({ id, still }: { id: PlaceId; still: boolean }) {
  const line = useRef<Line2>(null)
  const offset = useRef(0.7)
  const points = useMemo(() => ENTRANCE[id].route.map(([x, z]) => new THREE.Vector3(x, 0.05, z)), [id])
  useFrame((_, delta) => {
    if (!line.current) return
    offset.current = still ? 0 : Math.max(0, offset.current - delta * 0.9)
    line.current.material.dashOffset = offset.current
  })
  return <Line ref={line} points={points} color={ACCENT} lineWidth={3.2} dashed dashSize={0.22} gapSize={0.14} />
}

const projected = new THREE.Vector3()

function Pin({ id, still, labelRef }: { id: PlaceId; still: boolean; labelRef: React.RefObject<HTMLSpanElement | null> }) {
  const group = useRef<THREE.Group>(null!)
  const head = useRef<THREE.Mesh>(null!)
  const { pin, label } = ENTRANCE[id]
  useEffect(() => {
    if (!still) group.current.position.y = 1.2
    if (labelRef.current) labelRef.current.textContent = label
  }, [id, still, label, labelRef])
  useFrame((state, delta) => {
    easing.damp(group.current.position, 'y', 0, still ? 0.001 : 0.28, delta)
    // Keep the HTML label above the pin head: project its world position to the canvas.
    const el = labelRef.current
    if (!el) return
    head.current.getWorldPosition(projected).project(state.camera)
    const x = (projected.x + 1) / 2 * state.size.width
    const y = (1 - projected.y) / 2 * state.size.height
    el.style.transform = `translate(${x.toFixed(1)}px, ${(y - 26).toFixed(1)}px) translate(-50%, -100%)`
    el.style.opacity = projected.z < 1 ? '1' : '0'
  })
  return (
    <group position={[pin[0], 0, pin[1]]}>
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.012, 0]}><ringGeometry args={[0.12, 0.2, 32]} /><meshBasicMaterial color={ACCENT} transparent opacity={0.35} /></mesh>
      <group ref={group}>
        <mesh position={[0, 0.28, 0]} castShadow><cylinderGeometry args={[0.022, 0.022, 0.5, 10]} /><meshStandardMaterial color={ACCENT} /></mesh>
        <mesh ref={head} position={[0, 0.56, 0]} castShadow><sphereGeometry args={[0.1, 24, 16]} /><meshStandardMaterial color={ACCENT} roughness={0.35} /></mesh>
      </group>
    </group>
  )
}

function CameraRig({ selected, still }: { selected: PlaceId | null; still: boolean }) {
  const look = useRef(OVERVIEW.target.clone())
  const { width, height } = useThree((s) => s.size)
  const aspect = width / Math.max(height, 1)
  const { target, position } = useMemo(() => {
    const target = OVERVIEW.target.clone()
    if (selected) {
      const { focus, route } = ENTRANCE[selected]
      const [gateX, gateZ] = route[0]
      target.set(THREE.MathUtils.lerp(focus[0], gateX, 0.24), focus[1] - 0.5, THREE.MathUtils.lerp(focus[2], gateZ, 0.24))
    }
    const zoom = selected ? Math.max(1.37, 1.54 / aspect) : Math.max(1.90, 2.73 / aspect)
    const offset = OVERVIEW.offset.clone().multiplyScalar(zoom)
    if (selected && width >= 540) {
      // Leave space for the entrance details on the left of the desktop map.
      const right = new THREE.Vector3(-offset.z, 0, offset.x).normalize()
      const halfWidth = Math.tan(THREE.MathUtils.degToRad(FOV / 2)) * offset.length() * aspect
      target.addScaledVector(right, halfWidth * 0.22)
    }
    return { target, position: target.clone().add(offset) }
  }, [selected, aspect, width])
  useFrame((state, delta) => {
    if (still) {
      state.camera.position.copy(position)
      look.current.copy(target)
    } else {
      easing.damp3(state.camera.position, position, 0.48, delta)
      easing.damp3(look.current, target, 0.48, delta)
    }
    state.camera.lookAt(look.current)
  })
  return null
}

export type Anchor = { ref: React.RefObject<HTMLElement | null>; pos: [number, number, number] }

// Floating HTML chips that stay attached to points on the model.
function Anchors({ anchors }: { anchors: Anchor[] }) {
  const v = useMemo(() => new THREE.Vector3(), [])
  useFrame((state) => {
    for (const a of anchors) {
      const el = a.ref.current
      if (!el) continue
      v.set(...a.pos).project(state.camera)
      const x = (v.x + 1) / 2 * state.size.width
      const y = (1 - v.y) / 2 * state.size.height
      const edge = el.offsetWidth / 2 + 8
      const withinFrame = THREE.MathUtils.clamp(x, edge, state.size.width - edge)
      el.style.transform = `translate(${withinFrame.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, -100%)`
      el.style.opacity = v.z < 1 && x > 0 && x < state.size.width && y > el.offsetHeight && y < state.size.height ? '1' : '0'
    }
  })
  return null
}

export default function Campus({ selected, onSelect, still, labelRef, anchors }: { selected: PlaceId | null; onSelect: (id: PlaceId) => void; still: boolean; labelRef: React.RefObject<HTMLSpanElement | null>; anchors: Anchor[] }) {
  return (
    <Canvas
      className="campus-canvas"
      dpr={[1, 1.5]}
      shadows
      camera={{ position: OVERVIEW.target.clone().add(OVERVIEW.offset).toArray(), fov: FOV, near: 0.1, far: 120 }}
      gl={{ antialias: true }}
      onCreated={({ gl, scene }) => {
        gl.toneMapping = THREE.AgXToneMapping
        gl.toneMappingExposure = 1.5
        scene.background = new THREE.Color('#eef0f4')
      }}
      fallback={<p className="map-fallback">The 3D map needs WebGL. Use the list of places to find your entrance.</p>}
    >
      <Environment resolution={128} frames={1} environmentIntensity={0.7}>
        <Lightformer form="rect" intensity={2.4} position={[0, 8, 2]} rotation-x={Math.PI / 2} scale={[14, 10, 1]} />
        <Lightformer form="rect" intensity={1} color="#f1f4ff" position={[-8, 3, 4]} rotation-y={Math.PI / 2} scale={[8, 4, 1]} />
      </Environment>
      <directionalLight position={[6, 10, 5]} intensity={1.6} color="#ffffff" castShadow shadow-mapSize={[1024, 1024]} shadow-bias={-0.0004}>
        <orthographicCamera attach="shadow-camera" args={[-10, 10, 10, -10, 0.5, 30]} />
      </directionalLight>
      <ambientLight intensity={0.45} />

      <Ground />
      <Trees />
      {BUILDINGS.map((b, i) => (
        <Building key={b.id} id={b.id} parts={b.parts} index={i} selected={selected === b.id} onSelect={onSelect} still={still} />
      ))}
      <Parking index={BUILDINGS.length} selected={selected === 'parking'} onSelect={onSelect} still={still} />

      {selected && <Route key={selected} id={selected} still={still} />}
      {selected && <Pin id={selected} still={still} labelRef={labelRef} />}
      <CameraRig selected={selected} still={still} />
      <Anchors anchors={anchors} />
    </Canvas>
  )
}
