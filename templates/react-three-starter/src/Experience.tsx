import * as THREE from 'three'
import { useState } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { ContactShadows, Environment, Lightformer, PerformanceMonitor, Preload } from '@react-three/drei'
import { easing } from 'maath'
import { HeroObject } from './HeroObject'
import { useReducedMotion } from './useReducedMotion'

// Small eased tilt toward the pointer. No free orbit, no zoom.
function CameraRig({ still }: { still: boolean }) {
  useFrame((state, delta) => {
    if (still) return
    easing.damp3(
      state.camera.position,
      [state.pointer.x * 0.35, 0.25 + state.pointer.y * 0.2, 4.2],
      0.35,
      delta,
    )
    state.camera.lookAt(0, 0.15, 0)
  })
  return null
}

function Studio() {
  // A studio of soft area lights: crisp, controllable reflections without an external HDRI.
  // For a location look, use <Environment files="/hdr/your_scene_1k.hdr" /> (self-hosted, e.g. from Poly Haven).
  return (
    <Environment resolution={256} frames={1}>
      <Lightformer form="rect" intensity={3} position={[0, 4, -2]} scale={[6, 1.2, 1]} />
      <Lightformer form="rect" intensity={1.6} position={[-4, 1, 1]} rotation-y={Math.PI / 2} scale={[4, 2, 1]} />
      <Lightformer form="rect" intensity={1.2} position={[4, 0.5, 1]} rotation-y={-Math.PI / 2} scale={[4, 2, 1]} />
      <Lightformer form="ring" intensity={2} color="#ffd8b0" position={[2, 2.5, 3]} scale={1.2} />
    </Environment>
  )
}

export default function Experience() {
  const still = useReducedMotion()
  const [dpr, setDpr] = useState(1.5)

  return (
    <Canvas
      className="canvas"
      dpr={dpr}
      frameloop={still ? 'demand' : 'always'}
      camera={{ position: [0, 0.25, 4.2], fov: 32, near: 0.1, far: 50 }}
      gl={{ antialias: true }}
      onCreated={({ gl, scene }) => {
        gl.toneMapping = THREE.AgXToneMapping // keeps brand colours honest
        gl.toneMappingExposure = 1.05
        scene.background = new THREE.Color('#f3f1ec') // same as the page canvas
      }}
      fallback={<img className="poster" src="/poster.webp" alt="" />}
    >
      <PerformanceMonitor onDecline={() => setDpr(1)} onIncline={() => setDpr(1.75)} />
      <Studio />
      <HeroObject still={still} />
      <ContactShadows position={[0, -0.62, 0]} opacity={0.45} scale={6} blur={2.6} far={1.2} resolution={512} color="#2a241c" />
      <CameraRig still={still} />
      <Preload all />
    </Canvas>
  )
}
