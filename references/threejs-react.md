# three.js in React: recipes

Companion to [craft-3d-web](../skills/craft-3d-web/SKILL.md). A runnable project with these choices is in [templates/react-three-starter](../templates/react-three-starter/). Check the installed versions of `three`, `@react-three/fiber` and `@react-three/drei` and their docs before using an API; names move between majors.

## Page structure

```text
<main>
  <section class="hero">           HTML headline, copy, primary action (always readable)
    <div class="stage" aria-hidden> <Canvas> … </Canvas> or a poster image
  <section>…                         ordinary HTML sections; more canvases only where 3D explains something
```

- Code-split the scene (`lazy(() => import('./Experience'))`) so text and actions render first.
- Wrap the canvas in an error boundary and `Suspense`, both falling back to a poster image of the scene.
- `<Canvas fallback={…}>` covers browsers without WebGL.

## Canvas defaults

```tsx
<Canvas
  dpr={dpr}                                  // start at 1.5, PerformanceMonitor moves it between 1 and 2
  frameloop={reducedMotion ? 'demand' : 'always'}
  camera={{ position: [0, 0.3, 4.2], fov: 32 }}
  gl={{ antialias: true }}
  onCreated={({ gl, scene }) => {
    gl.toneMapping = THREE.AgXToneMapping    // or NeutralToneMapping for exact brand colour
    scene.background = new THREE.Color(pageCanvasColour)
  }}
>
  <PerformanceMonitor onDecline={() => setDpr(1)} onIncline={() => setDpr(2)} />
  <Environment files="/hdr/studio_1k.hdr" />   {/* or a Lightformer rig */}
  <Product />
  <ContactShadows position={[0, -0.6, 0]} opacity={0.45} blur={2.5} scale={6} />
  <CameraRig />
  <Preload all />
</Canvas>
```

## Model pipeline

```bash
# 1. Optimise geometry and textures
npx @gltf-transform/cli optimize source.glb public/models/product.glb --compress meshopt --texture-compress webp
# 2. Inspect the result: size, triangle count, texture sizes
npx @gltf-transform/cli inspect public/models/product.glb
# 3. Generate a typed component with named nodes and materials
npx gltfjsx public/models/product.glb --types --shadows
```

With named nodes you can recolour a part (`materials.Body.color.set(colour)`), hide an accessory, or animate a lid without traversing the scene graph.

## Scroll story

```tsx
<ScrollControls pages={3} damping={0.2}>
  <Story />                     {/* reads scroll inside useFrame */}
  <Scroll html>{/* HTML sections that scroll in sync */}</Scroll>
</ScrollControls>

function Story() {
  const scroll = useScroll()
  const ref = useRef<THREE.Group>(null!)
  useFrame((_, delta) => {
    const p = scroll.offset                  // 0 → 1 over the pages
    easing.dampE(ref.current.rotation, [0, p * Math.PI, 0], 0.25, delta)
  })
  return <group ref={ref}><Product /></group>
}
```

One idea per page: turn to show the back, open to show the inside, change colour. Under reduced motion, jump between the states.

## Configurator

- Keep the selected options in React state **outside** the canvas; pass them in as props.
- Every option is a real `<button aria-pressed>` or radio in HTML, with the price and name in text.
- Change materials, not models, for colourways. Ease colour changes over 200–300 ms with `easing.dampC`.
- Render on demand (`frameloop="demand"`, `invalidate()` after a change).

## Water and glass, done properly

- **Water.** For an ocean, use three's `Water` object from `three/examples/jsm/objects/Water.js` with a normal map, sun direction and the scene environment; for a calm reflective floor, drei's `MeshReflectorMaterial` with blur and a roughness map. A custom shader is fine when it reflects the real scene (see [examples/surf-school/sea.js](../examples/surf-school/sea.js)).
- **Glass.** `meshPhysicalMaterial` with `transmission={1}`, `thickness`, `ior≈1.45`, `roughness 0.02–0.15`, `attenuationColor`. Use drei's `MeshTransmissionMaterial` for one hero element; it is expensive.
- **Metal and paint.** `metalness 0.8–1`, `roughness 0.2–0.45`; paint gets `clearcoat 1`, `clearcoatRoughness 0.05`.

## Post-processing (optional)

```tsx
<EffectComposer multisampling={0}>
  <N8AO aoRadius={0.4} intensity={1.2} />
  <SMAA />
</EffectComposer>
```

Add `Bloom` only for real light sources (`luminanceThreshold` high, `intensity` low). Skip chromatic aberration, glitch and noise.

## Next.js

The canvas is client-only: put the scene in a `'use client'` component and load it with `dynamic(() => import('./Experience'), { ssr: false, loading: () => <Poster /> })`. Keep headline and copy server-rendered.

## Review checklist

- [ ] The subject is the product or a designed form, not a default primitive.
- [ ] Lit by an HDRI or Lightformers; grounded by a shadow; AgX or Neutral tone mapping.
- [ ] Camera composed; pointer tilt small and eased; no free zoom.
- [ ] Model ≤ 2 MB compressed; textures ≤ 2048²; 60 fps on a mid laptop; dpr adapts.
- [ ] HTML text and actions; poster for loading, errors and no WebGL; reduced motion respected.
- [ ] Assets' licences checked and credited where required.
