import * as THREE from 'three'
import { useMemo } from 'react'

const GLOW_VERT = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vView;
  void main() {
    vec4 world = modelMatrix * vec4(position, 1.0);
    vNormal = normalize(mat3(modelMatrix) * normal);
    vView = normalize(cameraPosition - world.xyz);
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`
const GLOW_FRAG = /* glsl */ `
  uniform vec3 uWarm;
  uniform vec3 uRim;
  varying vec3 vNormal;
  varying vec3 vView;
  void main() {
    float facing = clamp(dot(normalize(vNormal), normalize(vView)), 0.0, 1.0);
    vec3 colour = mix(uRim, uWarm, pow(facing, 1.6)) * (0.55 + 1.25 * pow(facing, 3.0));
    gl_FragColor = vec4(colour, 1.0);
  }
`

// Procedural stand-in for the product: a table lamp with a frosted glass globe,
// a warm bulb inside, and a turned aluminium base. Swap for <Model /> (see Model.tsx)
// once you have an optimised glTF of the real product.
export function HeroObject() {
  const glow = useMemo(() => ({ uWarm: { value: new THREE.Color(1.9, 1.35, 0.85) }, uRim: { value: new THREE.Color(0.55, 0.3, 0.16) } }), [])
  // Base profile, turned on a lathe: radius, height in metres.
  const base = useMemo(() => {
    const profile = [
      [0, 0], [0.5, 0], [0.54, 0.012], [0.55, 0.05], [0.52, 0.075], [0.3, 0.1],
      [0.16, 0.14], [0.12, 0.2], [0.11, 0.42], [0.15, 0.45], [0.2, 0.47], [0, 0.47],
    ].map(([x, y]) => new THREE.Vector2(x, y))
    return new THREE.LatheGeometry(profile, 128)
  }, [])

  return (
    <group>
      <mesh geometry={base} castShadow receiveShadow>
        <meshPhysicalMaterial color="#c9c3bb" metalness={1} roughness={0.28} clearcoat={0.3} clearcoatRoughness={0.2} />
      </mesh>

      {/* Frosted globe, lit from inside: brightest where the glass faces you, softer at the rim.
          Values above 1 are left untone-mapped so the bloom pass picks up only this light. */}
      <mesh position={[0, 0.95, 0]}>
        <sphereGeometry args={[0.49, 96, 64]} />
        <shaderMaterial
          toneMapped={false}
          uniforms={glow}
          vertexShader={GLOW_VERT}
          fragmentShader={GLOW_FRAG}
        />
      </mesh>
      <pointLight position={[0, 0.95, 0]} intensity={5} distance={4} decay={2} color="#ffbe86" />

      {/* Thin clear outer glass: catches the studio highlights. */}
      <mesh position={[0, 0.95, 0]} castShadow>
        <sphereGeometry args={[0.5, 96, 64]} />
        <meshPhysicalMaterial transmission={1} roughness={0.04} thickness={0.04} ior={1.5} color="#ffffff" clearcoat={1} clearcoatRoughness={0.04} transparent />
      </mesh>
    </group>
  )
}
