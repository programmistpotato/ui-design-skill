import type React from 'react'
import * as THREE from 'three'
import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { RoundedBox } from '@react-three/drei'
import { easing } from 'maath'
import type { PartId, Variant } from './data'
import { grainNormal, knitTextures, machinedTextures } from './textures'

export type LightMode = 'glow' | 'beat' | 'off'
export type Live = { scene: 'hero' | 'inside' | 'light' | 'specs' | 'buy'; explode: number }
export type Anchor = { id: PartId; ref: React.RefObject<HTMLElement | null> }

export const TOP = 0.86
export const BOTTOM = -0.82
const A0 = Math.asin(BOTTOM), A1 = Math.asin(TOP)
const R_TOP = Math.sqrt(1 - TOP * TOP)
const R_BOT = Math.sqrt(1 - BOTTOM * BOTTOM)

// Resting height and how far each part travels when the sphere comes apart (top to bottom).
export const STACK = {
  cap:      { y: TOP, travel: 2.35 },
  ring:     { y: TOP, travel: 2.05 },
  upper:    { y: 0, travel: 1.6 },
  tweeters: { y: 0.26, travel: 1.0 },
  board:    { y: 0.1, travel: 0.5 },
  battery:  { y: -0.1, travel: 0 },
  woofer:   { y: -0.48, travel: -0.72 },
  lower:    { y: 0, travel: -1.4 },
  base:     { y: BOTTOM, travel: -2.0 },
}
const LABEL_AT: Record<PartId, [keyof typeof STACK, number, number]> = {
  cap: ['cap', 0.5, 0.03], ring: ['ring', 0.47, 0.02], tweeters: ['tweeters', 0.86, 0], board: ['board', 0.56, 0.01],
  battery: ['battery', 0.44, 0], woofer: ['woofer', 0.58, -0.05], base: ['base', 0.58, -0.03],
}

/** The knitted shell: latitude-based UVs so both halves continue the same stitches. */
function shell(from: number, to: number, tuckTop: boolean, tuckBottom: boolean) {
  const pts: THREE.Vector2[] = []
  if (tuckBottom) pts.push(new THREE.Vector2(Math.cos(from) - 0.012, Math.sin(from) + 0.002))
  for (let i = 0; i <= 96; i++) { const a = from + (to - from) * (i / 96); pts.push(new THREE.Vector2(Math.cos(a), Math.sin(a))) }
  if (tuckTop) pts.push(new THREE.Vector2(Math.cos(to) - 0.012, Math.sin(to) - 0.002))
  const g = new THREE.LatheGeometry(pts, 256)
  const pos = g.attributes.position, uv = g.attributes.uv
  for (let i = 0; i < uv.count; i++) {
    const y = Math.max(-1, Math.min(1, pos.getY(i)))
    uv.setY(i, (Math.asin(y) - A0) / (A1 - A0))
  }
  g.computeVertexNormals()
  return g
}
const lathe = (pts: [number, number][], seg = 160) => new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), seg)

function useMaterials(variant: Variant) {
  return useMemo(() => {
    const knit = knitTextures(256, 8)
    knit.normal.repeat.set(20, 6); knit.map.repeat.set(20, 6)
    const mach = machinedTextures(512, 150)
    const grain = grainNormal(128); grain.repeat.set(6, 2)
    return {
      fabric: new THREE.MeshPhysicalMaterial({ color: variant.fabric, map: knit.map, normalMap: knit.normal, normalScale: new THREE.Vector2(0.75, 0.75), roughness: 0.94, sheen: 0.7, sheenRoughness: 0.65, sheenColor: new THREE.Color(variant.sheen) , side: THREE.DoubleSide}),
      capTop: new THREE.MeshPhysicalMaterial({ color: variant.cap, metalness: 0.92, roughness: 0.26, normalMap: mach.normal, normalScale: new THREE.Vector2(0.35, 0.35), anisotropy: 0.85, anisotropyMap: mach.anisotropy, clearcoat: 0.25, clearcoatRoughness: 0.25 }),
      polished: new THREE.MeshPhysicalMaterial({ color: variant.cap, metalness: 1, roughness: 0.12 , side: THREE.DoubleSide}),
      icon: new THREE.MeshStandardMaterial({ color: variant.icon, metalness: 0.4, roughness: 0.55 }),
      diffuser: new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: 0.42, clearcoat: 0.6, clearcoatRoughness: 0.2, emissive: new THREE.Color(variant.light), emissiveIntensity: 2 , side: THREE.DoubleSide}),
      silicone: new THREE.MeshPhysicalMaterial({ color: '#232427', roughness: 0.82, normalMap: grain, normalScale: new THREE.Vector2(0.4, 0.4), sheen: 0.3, sheenColor: new THREE.Color('#55575c') , side: THREE.DoubleSide}),
      frame: new THREE.MeshStandardMaterial({ color: '#1C1D20', roughness: 0.58, metalness: 0.15, normalMap: grain, normalScale: new THREE.Vector2(0.15, 0.15) , side: THREE.DoubleSide}),
      port: new THREE.MeshStandardMaterial({ color: '#0A0A0B', roughness: 0.6 }),
      tongue: new THREE.MeshStandardMaterial({ color: '#B49654', roughness: 0.35, metalness: 0.9 }),
      chrome: new THREE.MeshStandardMaterial({ color: '#D2D4D9', roughness: 0.14, metalness: 1 }),
      darkChrome: new THREE.MeshStandardMaterial({ color: '#4A4C52', roughness: 0.25, metalness: 1 }),
      dome: new THREE.MeshPhysicalMaterial({ color: '#8C8F96', roughness: 0.32, metalness: 0.7, clearcoat: 0.5 }),
      paper: new THREE.MeshStandardMaterial({ color: '#2B2B2E', roughness: 0.92, normalMap: grain, normalScale: new THREE.Vector2(0.25, 0.25) , side: THREE.DoubleSide}),
      rubber: new THREE.MeshStandardMaterial({ color: '#1B1B1D', roughness: 0.75 , side: THREE.DoubleSide}),
      ferrite: new THREE.MeshStandardMaterial({ color: '#3A3B3F', roughness: 0.85 }),
      pcb: new THREE.MeshStandardMaterial({ color: '#0E3A2D', roughness: 0.45, metalness: 0.1 }),
      chip: new THREE.MeshStandardMaterial({ color: '#121214', roughness: 0.5 }),
      shield: new THREE.MeshStandardMaterial({ color: '#BFC2C8', roughness: 0.35, metalness: 1 }),
      gold: new THREE.MeshStandardMaterial({ color: '#D6A84A', roughness: 0.3, metalness: 1 }),
      cell: new THREE.MeshPhysicalMaterial({ color: '#2F5D9C', roughness: 0.35, clearcoat: 0.8, clearcoatRoughness: 0.15 }),
      label: new THREE.MeshStandardMaterial({ color: '#E9B86A', roughness: 0.6 }),
      red: new THREE.MeshStandardMaterial({ color: '#C8332B', roughness: 0.5 }),
      white: new THREE.MeshStandardMaterial({ color: '#EDEDED', roughness: 0.6 }),
    }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps
}

function shapeGeo(shape: THREE.Shape, depth: number) {
  const g = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelThickness: depth * 0.4, bevelSize: depth * 0.4, bevelSegments: 3, curveSegments: 16 })
  g.rotateX(-Math.PI / 2)
  return g
}
function roundRect(w: number, h: number, r: number) {
  const s = new THREE.Shape()
  s.moveTo(-w / 2 + r, -h / 2); s.lineTo(w / 2 - r, -h / 2); s.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r)
  s.lineTo(w / 2, h / 2 - r); s.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2); s.lineTo(-w / 2 + r, h / 2)
  s.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r); s.lineTo(-w / 2, -h / 2 + r); s.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2)
  return s
}

export function Speaker({ variant, mode, live, still, anchors, yaw }: { variant: Variant; mode: LightMode; live: React.RefObject<Live>; still: boolean; anchors: Anchor[]; yaw: React.RefObject<number> }) {
  const group = useRef<THREE.Group>(null!)
  const spin = useRef<THREE.Group>(null!)
  const refs = useRef<Partial<Record<keyof typeof STACK, THREE.Object3D | null>>>({})
  const explode = useRef(0)
  const m = useMaterials(variant)

  const geo = useMemo(() => {
    const plus = new THREE.Shape(); const a = 0.045, b = 0.011
    plus.moveTo(-b, -a); plus.lineTo(b, -a); plus.lineTo(b, -b); plus.lineTo(a, -b); plus.lineTo(a, b); plus.lineTo(b, b); plus.lineTo(b, a)
    plus.lineTo(-b, a); plus.lineTo(-b, b); plus.lineTo(-a, b); plus.lineTo(-a, -b); plus.lineTo(-b, -b); plus.lineTo(-b, -a)
    return {
      upper: shell(0, A1, true, false),
      lower: shell(A0, 0, false, true),
      // polished chamfered trim around the top, then the recessed machined disc
      trimTop: lathe([[R_TOP - 0.006, TOP - 0.02], [R_TOP + 0.004, TOP - 0.012], [R_TOP + 0.006, TOP + 0.002], [R_TOP - 0.002, TOP + 0.016], [R_TOP - 0.026, TOP + 0.018], [R_TOP - 0.032, TOP + 0.01]], 192),
      capDisc: new THREE.CircleGeometry(R_TOP - 0.058, 128).rotateX(-Math.PI / 2),
      // a frosted halo set into the top, between the trim and the machined disc
      diffuser: lathe([[R_TOP - 0.032, TOP + 0.006], [R_TOP - 0.034, TOP + 0.0145], [R_TOP - 0.045, TOP + 0.017], [R_TOP - 0.056, TOP + 0.0145], [R_TOP - 0.058, TOP + 0.006]], 192),
      plus: shapeGeo(plus, 0.003),
      minus: shapeGeo(roundRect(0.09, 0.022, 0.011), 0.003),
      dot: new THREE.CylinderGeometry(0.03, 0.03, 0.004, 48),
      dotRing: new THREE.TorusGeometry(0.05, 0.004, 12, 64).rotateX(Math.PI / 2),
      trimBot: lathe([[R_BOT - 0.012, BOTTOM + 0.004], [R_BOT + 0.004, BOTTOM + 0.006], [R_BOT + 0.008, BOTTOM - 0.02], [R_BOT - 0.004, BOTTOM - 0.05], [R_BOT - 0.03, BOTTOM - 0.052]], 192),
      foot: lathe([[0.001, BOTTOM - 0.105], [R_BOT - 0.09, BOTTOM - 0.105], [R_BOT - 0.065, BOTTOM - 0.098], [R_BOT - 0.05, BOTTOM - 0.075], [R_BOT - 0.045, BOTTOM - 0.05]], 128),
      ringFrame: lathe([[0.6, -0.04], [0.7, -0.04], [0.71, 0.04], [0.6, 0.04], [0.6, -0.04]], 128),
      waveguide: new THREE.CylinderGeometry(0.095, 0.055, 0.06, 48, 1, true),
      dome: new THREE.SphereGeometry(0.055, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2),
      cone: lathe([[0.07, 0.03], [0.14, 0.0], [0.26, -0.07], [0.38, -0.13], [0.47, -0.16]], 128),
      surround: lathe(Array.from({ length: 13 }, (_, i) => { const t = (i / 12) * Math.PI; return [0.5 + Math.cos(Math.PI - t) * 0.035, -0.16 + Math.sin(t) * 0.03] as [number, number] }), 128),
      basketRim: lathe([[0.53, -0.17], [0.6, -0.17], [0.6, -0.15], [0.53, -0.15], [0.53, -0.17]], 128),
      dustCap: new THREE.SphereGeometry(0.09, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2.4),
    }
  }, [])

  const target = useMemo(() => ({ fab: new THREE.Color(), cap: new THREE.Color(), light: new THREE.Color(), icon: new THREE.Color() }), [])
  const tmp = useMemo(() => new THREE.Vector3(), [])
  useEffect(() => {
    target.fab.set(variant.fabric); target.cap.set(variant.cap); target.light.set(variant.light); target.icon.set(variant.icon)
    m.fabric.sheenColor.set(variant.sheen)
  }, [variant, target, m])

  useFrame((state, delta) => {
    const s = still ? 0.0001 : 0.35
    easing.dampC(m.fabric.color, target.fab, s, delta)
    easing.dampC(m.capTop.color, target.cap, s, delta)
    easing.dampC(m.polished.color, target.cap, s, delta)
    easing.dampC(m.icon.color, target.icon, s, delta)
    easing.dampC(m.diffuser.emissive, target.light, s, delta)
    const t = state.clock.elapsedTime
    const beat = Math.pow(Math.max(0, Math.sin(t * Math.PI * 2)), 6)
    const level = mode === 'off' ? 0 : mode === 'beat' && !still ? 0.35 + beat : 0.7
    easing.damp(m.diffuser, 'emissiveIntensity', level * 2.6, mode === 'beat' ? 0.04 : 0.3, delta)

    const goal = live.current.scene === 'inside' ? live.current.explode : 0
    explode.current = still ? goal : THREE.MathUtils.damp(explode.current, goal, 6, delta)
    const e = explode.current
    for (const [k, v] of Object.entries(STACK)) {
      const o = refs.current[k as keyof typeof STACK]
      if (o) o.position.y = v.y + v.travel * e - (k === 'cap' || k === 'ring' || k === 'base' ? v.y : 0)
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
      el.style.transform = `translate3d(${((tmp.x + 1) / 2 * state.size.width).toFixed(1)}px, ${((1 - tmp.y) / 2 * state.size.height).toFixed(1)}px, 0)`
      el.dataset.visible = e > 0.55 && live.current.scene === 'inside' ? 'true' : 'false'
    }
  })

  const set = (k: keyof typeof STACK) => (o: THREE.Object3D | null) => { refs.current[k] = o }
  const S = { castShadow: true, receiveShadow: true }

  return (
    <group ref={group}>
      <group ref={spin}>
        {/* Knitted shell */}
        <mesh ref={set('upper')} geometry={geo.upper} material={m.fabric} {...S} />
        <mesh ref={set('lower')} geometry={geo.lower} material={m.fabric} {...S} />

        {/* Machined top with touch controls */}
        <group ref={set('cap')}>
          <mesh geometry={geo.trimTop} material={m.polished} {...S} />
          <mesh geometry={geo.capDisc} material={m.capTop} position-y={TOP + 0.01} receiveShadow />
          <mesh geometry={geo.plus} material={m.icon} position={[0.2, TOP + 0.011, 0]} />
          <mesh geometry={geo.minus} material={m.icon} position={[-0.2, TOP + 0.011, 0]} />
          <mesh geometry={geo.dot} material={m.icon} position={[0, TOP + 0.012, 0]} />
          <mesh geometry={geo.dotRing} material={m.icon} position={[0, TOP + 0.012, 0]} />
          <mesh material={m.port} position={[0, TOP + 0.012, -0.36]}><cylinderGeometry args={[0.006, 0.006, 0.004, 16]} /></mesh>
        </group>

        {/* Light ring: a frosted halo around the top */}
        <group ref={set('ring')}>
          <mesh geometry={geo.diffuser} material={m.diffuser} />
        </group>

        {/* Five tweeters in waveguides on a moulded ring */}
        <group ref={set('tweeters')}>
          <mesh geometry={geo.ringFrame} material={m.frame} {...S} />
          {Array.from({ length: 5 }, (_, i) => {
            const a = (i / 5) * Math.PI * 2
            return (
              <group key={i} position={[Math.cos(a) * 0.74, 0, Math.sin(a) * 0.74]} rotation={[0, -a, -Math.PI / 2]}>
                <mesh material={m.frame} position-y={-0.03} {...S}><cylinderGeometry args={[0.11, 0.11, 0.09, 48]} /></mesh>
                <mesh geometry={geo.waveguide} material={m.darkChrome} position-y={0.045} />
                <mesh geometry={geo.dome} material={m.dome} position-y={0.02} scale={[1, 0.6, 1]} />
                {[0, Math.PI].map((r) => <mesh key={r} material={m.chrome} position={[Math.cos(r) * 0.085, 0.017, Math.sin(r) * 0.085]}><cylinderGeometry args={[0.009, 0.009, 0.006, 16]} /></mesh>)}
              </group>
            )
          })}
        </group>

        {/* Main board */}
        <group ref={set('board')}>
          <mesh material={m.pcb} {...S}><cylinderGeometry args={[0.55, 0.55, 0.016, 96]} /></mesh>
          <mesh material={m.gold} rotation-x={Math.PI / 2} position-y={0.008}><torusGeometry args={[0.535, 0.004, 6, 128]} /></mesh>
          <mesh material={m.shield} position={[0, 0.026, 0]} castShadow><boxGeometry args={[0.24, 0.035, 0.24]} /></mesh>
          {[[-0.3, 0.12, 0.12, 0.08], [0.3, -0.1, 0.1, 0.1], [0.12, 0.3, 0.14, 0.06], [-0.14, -0.32, 0.1, 0.07], [0.33, 0.16, 0.06, 0.06]].map(([x, z, w, d], i) => (
            <mesh key={i} material={m.chip} position={[x, 0.016, z]} castShadow><boxGeometry args={[w, 0.016, d]} /></mesh>
          ))}
          {Array.from({ length: 18 }, (_, i) => { const a = (i / 18) * Math.PI * 2; return <mesh key={i} material={m.gold} position={[Math.cos(a) * 0.46, 0.01, Math.sin(a) * 0.46]}><cylinderGeometry args={[0.012, 0.012, 0.004, 12]} /></mesh> })}
          <mesh material={m.white} position={[-0.38, 0.022, -0.12]}><boxGeometry args={[0.08, 0.03, 0.05]} /></mesh>
          {[-0.06, 0.06].map((x) => <mesh key={x} material={m.chip} position={[x, 0.014, 0.42]}><cylinderGeometry args={[0.018, 0.018, 0.012, 16]} /></mesh>)}
        </group>

        {/* Battery: three cells in a holder */}
        <group ref={set('battery')}>
          <RoundedBox args={[0.62, 0.2, 0.46]} radius={0.03} smoothness={4} material={m.frame} {...S} />
          {[-0.13, 0, 0.13].map((z) => (
            <group key={z} position={[0, 0.06, z]} rotation-z={Math.PI / 2}>
              <mesh material={m.cell} castShadow><cylinderGeometry args={[0.06, 0.06, 0.56, 40]} /></mesh>
              <mesh material={m.chrome} position-y={0.285}><cylinderGeometry args={[0.045, 0.045, 0.012, 24]} /></mesh>
              <mesh material={m.label} position-y={-0.06}><cylinderGeometry args={[0.0605, 0.0605, 0.12, 40, 1, true]} /></mesh>
            </group>
          ))}
          <mesh material={m.red} position={[0.31, 0.11, 0.2]}><boxGeometry args={[0.03, 0.012, 0.04]} /></mesh>
        </group>

        {/* Woofer, firing down: basket, cone, surround, dust cap, magnet */}
        <group ref={set('woofer')}>
          <mesh geometry={geo.cone} material={m.paper} {...S} />
          <mesh geometry={geo.surround} material={m.rubber} {...S} />
          <mesh geometry={geo.basketRim} material={m.frame} {...S} />
          <mesh geometry={geo.dustCap} material={m.darkChrome} position-y={0.02} rotation-x={Math.PI} scale={[1, 0.6, 1]} />
          {[0, 1, 2, 3].map((i) => { const a = (i / 4) * Math.PI * 2 + Math.PI / 4; return (
            <mesh key={i} material={m.frame} position={[Math.cos(a) * 0.38, -0.03, Math.sin(a) * 0.38]} rotation={[0, -a, -0.6]} castShadow><boxGeometry args={[0.44, 0.02, 0.035]} /></mesh>
          ) })}
          <mesh material={m.chrome} position-y={0.09}><cylinderGeometry args={[0.22, 0.22, 0.016, 64]} /></mesh>
          <mesh material={m.ferrite} position-y={0.135} castShadow><cylinderGeometry args={[0.215, 0.215, 0.075, 64]} /></mesh>
          <mesh material={m.chrome} position-y={0.18}><cylinderGeometry args={[0.2, 0.2, 0.016, 64]} /></mesh>
          <mesh material={m.red} position={[0.56, -0.15, 0]}><boxGeometry args={[0.03, 0.02, 0.03]} /></mesh>
          <mesh material={m.chip} position={[0.56, -0.15, 0.06]}><boxGeometry args={[0.03, 0.02, 0.03]} /></mesh>
        </group>

        {/* Base: aluminium ring with USB-C, silicone foot */}
        <group ref={set('base')}>
          <mesh geometry={geo.trimBot} material={m.polished} {...S} />
          <mesh geometry={geo.foot} material={m.silicone} {...S} />
          <mesh material={m.port} position={[0, BOTTOM - 0.022, -(R_BOT - 0.001)]} rotation-z={Math.PI / 2}><capsuleGeometry args={[0.01, 0.044, 6, 16]} /></mesh>
          <mesh material={m.tongue} position={[0, BOTTOM - 0.022, -(R_BOT + 0.008)]}><boxGeometry args={[0.036, 0.004, 0.003]} /></mesh>
        </group>
      </group>
    </group>
  )
}
