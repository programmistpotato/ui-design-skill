import * as THREE from 'three'
import { useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { ContactShadows, Environment, Lightformer, PerformanceMonitor, Preload } from '@react-three/drei'
import { EffectComposer, Bloom, ToneMapping } from '@react-three/postprocessing'
import { ToneMappingMode } from 'postprocessing'
import { easing } from 'maath'
import { HeroObject } from './HeroObject'
import { useReducedMotion } from './useReducedMotion'

const PAGE = '#15120f' // keep equal to --canvas in styles.css so the scene sits in the page

// A small, eased tilt toward the pointer around the product. No free orbit, no zoom.
// The camera looks at the centre of the frame; the product is offset, so it lands on the right third.
function CameraRig({ still }: { still: boolean }) {
  useFrame((state, delta) => {
    if (still) return
    easing.damp3(state.camera.position, [state.pointer.x * 0.4, 1.05 + state.pointer.y * 0.25, 4.6], 0.4, delta)
    state.camera.lookAt(0, 0.62, 0)
  })
  return null
}

// Wide screens: the product sits on the right third and the HTML copy on the left.
// Tall screens: a smaller product in the upper half, the copy below it.
function Composition({ still }: { still: boolean }) {
  const wide = useThree((s) => s.size.width / s.size.height > 1.15)
  const [x, y, scale] = wide ? [1.15, 0, 1] : [0, 0.62, 0.66]
  return (
    <>
      <group position={[x, y, 0]} scale={scale}>
        <HeroObject />
      </group>
      <ContactShadows position={[x, y, 0]} opacity={0.7} scale={5 * scale} blur={2.4} far={1.6} resolution={512} color="#000000" />
      <CameraRig still={still} />
    </>
  )
}

function Studio() {
  // Soft area lights give the aluminium long, clean reflections.
  // For a location look, use <Environment files="/hdr/your_scene_1k.hdr" /> (self-hosted, e.g. from Poly Haven).
  return (
    <Environment resolution={256} frames={1} environmentIntensity={0.55}>
      <Lightformer form="rect" intensity={2.2} position={[0, 4, -1]} rotation-x={Math.PI / 2} scale={[6, 2, 1]} />
      <Lightformer form="rect" intensity={1.4} color="#ffe2c4" position={[-4, 1.2, 1.5]} rotation-y={Math.PI / 2} scale={[3, 1.6, 1]} />
      <Lightformer form="rect" intensity={0.8} color="#c8d6ff" position={[4, 1, -1]} rotation-y={-Math.PI / 2} scale={[3, 1.2, 1]} />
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
      camera={{ position: [0, 1.05, 4.6], fov: 30, near: 0.1, far: 40 }}
      gl={{ antialias: true }}
      onCreated={({ gl, scene, camera }) => {
        gl.toneMappingExposure = 1.1 // AgX tone mapping is applied in the effect pass below
        scene.background = new THREE.Color(PAGE)
        camera.lookAt(0, 0.62, 0)
      }}
      fallback={<img className="poster" src="/poster.webp" alt="" />}
    >
      <PerformanceMonitor onDecline={() => setDpr(1)} onIncline={() => setDpr(1.75)} />
      <Studio />
      <Composition still={still} />
      {/* Bloom only from the lamp (values above 1), then AgX tone mapping, which keeps colours honest. */}
      <EffectComposer multisampling={4}>
        <Bloom mipmapBlur luminanceThreshold={1} intensity={0.55} radius={0.7} />
        <ToneMapping mode={ToneMappingMode.AGX} />
      </EffectComposer>
      <Preload all />
    </Canvas>
  )
}
