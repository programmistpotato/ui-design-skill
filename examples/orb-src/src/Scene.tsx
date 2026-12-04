import type React from 'react'
import * as THREE from 'three'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Environment, Lightformer, PerformanceMonitor } from '@react-three/drei'
import { Bloom, EffectComposer, N8AO, SMAA, ToneMapping } from '@react-three/postprocessing'
import { ToneMappingMode } from 'postprocessing'
import { easing } from 'maath'
import type { Variant } from './data'
import { Speaker, type Anchor, type LightMode, type Live } from './Speaker'

export type { Anchor, LightMode, Live }
export type SceneId = Live['scene']

type Shot = { pos: [number, number, number]; target: [number, number, number] }
const SHOTS: Record<SceneId, { wide: Shot; narrow: Shot }> = {
  hero:   { wide: { pos: [0, 2.9, 8.4], target: [0, 1.3, 0] },       narrow: { pos: [0, 2.2, 16], target: [0, 1.0, 0] } },
  inside: { wide: { pos: [0.8, 4.4, 13.0], target: [-3.0, 0.15, 0] }, narrow: { pos: [0.4, 0.6, 15.5], target: [0, -0.6, 0] } },
  light:  { wide: { pos: [2.4, 5.0, 6.0], target: [-1.9, 0.1, 0.3] },  narrow: { pos: [1.6, 5.0, 4.4], target: [0, -0.6, 0] } },
  specs:  { wide: { pos: [0, 1.4, 11], target: [0, -2.3, 0] },        narrow: { pos: [0, 1.4, 13], target: [0, -3.4, 0] } },
  buy:    { wide: { pos: [0, 0.7, 7.4], target: [2.3, 0.05, 0] },     narrow: { pos: [0, 0.8, 9.8], target: [0, -1.4, 0] } },
}

function CameraRig({ live, still }: { live: React.RefObject<Live>; still: boolean }) {
  const look = useRef(new THREE.Vector3(0, 1.02, 0))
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

// The page colour behind the product, eased so it matches the CSS transition.
function Backdrop({ color, still }: { color: string; still: boolean }) {
  const scene = useThree((s) => s.scene)
  const target = useMemo(() => new THREE.Color(), [])
  useEffect(() => { target.set(color); if (!(scene.background instanceof THREE.Color)) scene.background = target.clone() }, [color, scene, target])
  useFrame((_, delta) => { if (scene.background instanceof THREE.Color) easing.dampC(scene.background, target, still ? 0.0001 : 0.3, delta) })
  return null
}

export default function Scene({ variant, mode, live, still, anchors }: { variant: Variant; mode: LightMode; live: React.RefObject<Live>; still: boolean; anchors: Anchor[] }) {
  const yaw = useRef(-0.5)
  const [dpr, setDpr] = useState(1.75)
  const [ao, setAo] = useState(() => new URLSearchParams(location.search).get('ao') !== '0')
  return (
    <Canvas
      dpr={dpr}
      shadows="soft"
      camera={{ position: [0, 1.5, 8.8], fov: 30, near: 0.1, far: 100 }}
      gl={{ antialias: false, alpha: true, powerPreference: 'high-performance' }}
      onCreated={({ gl }) => gl.setClearColor(0x000000, 0)}
    >
      <PerformanceMonitor onDecline={() => { setDpr(1); setAo(false) }} onIncline={() => setDpr(Math.min(2, window.devicePixelRatio || 1))} />
      <Environment resolution={512}>
        <Lightformer form="rect" intensity={2.6} position={[0, 5, 1.5]} rotation-x={Math.PI / 2} scale={[8, 5, 1]} />
        <Lightformer form="rect" intensity={1.8} position={[-5, 1.6, 2]} rotation-y={Math.PI / 2} scale={[5, 2.4, 1]} />
        <Lightformer form="rect" intensity={1.2} color="#FFF1E2" position={[5, 1.2, -1]} rotation-y={-Math.PI / 2} scale={[5, 2.4, 1]} />
        <Lightformer form="rect" intensity={0.6} position={[0, -2, 4]} rotation-x={-Math.PI / 3} scale={[6, 1.2, 1]} />
        <Lightformer form="ring" intensity={0.9} position={[2, 2, -6]} scale={3.5} />
      </Environment>
      <ambientLight intensity={0.12} />
      <directionalLight position={[3, 6, 4]} intensity={1.1} castShadow shadow-mapSize={[2048, 2048]} shadow-bias={-0.0002} shadow-normalBias={0.02}
        shadow-camera-left={-3} shadow-camera-right={3} shadow-camera-top={4} shadow-camera-bottom={-4} shadow-camera-near={1} shadow-camera-far={16} />
      <Speaker variant={variant} mode={mode} live={live} still={still} anchors={anchors} yaw={yaw} />
      <CameraRig live={live} still={still} />
      <Drag yaw={yaw} />
      {ao ? (
        <EffectComposer multisampling={0} key="ao">
          <N8AO aoRadius={0.28} distanceFalloff={0.5} intensity={1.6} quality="medium" halfRes />
          <Bloom mipmapBlur luminanceThreshold={0.92} luminanceSmoothing={0.15} intensity={0.55} />
          <ToneMapping mode={ToneMappingMode.AGX} />
          <SMAA />
        </EffectComposer>
      ) : (
        <EffectComposer multisampling={0} key="lite">
          <Bloom mipmapBlur luminanceThreshold={0.92} luminanceSmoothing={0.15} intensity={0.55} />
          <ToneMapping mode={ToneMappingMode.AGX} />
          <SMAA />
        </EffectComposer>
      )}
    </Canvas>
  )
}
