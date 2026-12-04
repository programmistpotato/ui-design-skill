import * as THREE from 'three'
import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { RoundedBox } from '@react-three/drei'
import { easing } from 'maath'

// Procedural stand-in for the product: a glass lens on an anodised base.
// Swap for <Model /> (see Model.tsx) once you have an optimised glTF.
export function HeroObject({ still }: { still: boolean }) {
  const group = useRef<THREE.Group>(null)
  const lensShape = useMemo(() => new THREE.SphereGeometry(0.62, 96, 64), [])

  useFrame((state, delta) => {
    if (still || !group.current) return
    // One slow idle turn, eased toward the pointer.
    easing.dampE(group.current.rotation, [0, state.clock.elapsedTime * 0.15 + state.pointer.x * 0.25, 0], 0.4, delta)
  })

  return (
    <group ref={group} position={[0, 0.05, 0]}>
      <mesh geometry={lensShape} position={[0, 0.25, 0]} scale={[1, 0.62, 1]} castShadow>
        <meshPhysicalMaterial
          transmission={1}
          thickness={0.9}
          roughness={0.06}
          ior={1.45}
          clearcoat={1}
          attenuationColor="#cfe6ff"
          attenuationDistance={1.6}
          color="#ffffff"
        />
      </mesh>
      <RoundedBox args={[1.5, 0.22, 1.5]} radius={0.1} smoothness={6} position={[0, -0.5, 0]} castShadow receiveShadow>
        <meshPhysicalMaterial color="#2b2d31" metalness={0.9} roughness={0.32} clearcoat={0.4} />
      </RoundedBox>
    </group>
  )
}
