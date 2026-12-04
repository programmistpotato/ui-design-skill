---
name: craft-3d-web
description: >-
  Build high-quality 3D websites with three.js in React (React Three Fiber and
  drei): when 3D is worth it, sourcing and optimising glTF models, lighting,
  materials, camera, scroll, performance budgets, fallbacks and the 3D looks
  that read as generated. Use for product pages, configurators, immersive
  landing pages, or whenever the user asks for three.js, WebGL or 3D.
---

# Craft: 3D on the Web (three.js + React)

3D earns its place when the **object or the place is the product**: a bike, a shoe, a speaker, a building, a coastline. It also works when the brief explicitly asks for an immersive, memorable first screen. A form, a dashboard or a blog does not need it. Full code: [references/threejs-react.md](../../references/threejs-react.md). Starter project: [templates/react-three-starter](../../templates/react-three-starter/).

## 1. Stack

| Need | Use |
| :--- | :--- |
| App shell | React + TypeScript + Vite; Next.js when the site needs routing, SSR or SEO (mount the canvas client-only) |
| Renderer | `three` through `@react-three/fiber` (declarative scene, React state, Suspense) |
| Helpers | `@react-three/drei`: `useGLTF`, `Environment`, `Lightformer`, `ContactShadows`, `AccumulativeShadows`, `MeshTransmissionMaterial`, `ScrollControls`, `PerformanceMonitor`, `Preload` |
| Post-processing | `@react-three/postprocessing`, only `SMAA`, `N8AO` and a subtle `Bloom` or `Vignette` when they serve the look |
| Easing | `maath/easing` `damp` / `damp3` in `useFrame`; never linear lerps tied to frame rate |

Check installed versions before writing code (`npm ls three @react-three/fiber @react-three/drei`) and read that version's docs. R3F 9 pairs with React 19.

## 2. Models: the quality starts here

1. **Source.** Prefer a model made for the brand (Blender, a 3D artist, the client's CAD). Free sources with clear licences: [Poly Haven](https://polyhaven.com/models) (CC0 models, HDRIs, textures), [Kenney](https://kenney.nl/assets) and [Quaternius](https://quaternius.com/) (CC0, stylised). Sketchfab and marketplaces: check the licence on each asset and credit CC-BY. Khronos sample models are for testing only. Never ship an asset whose licence you have not read.
2. **Check before using.** Real-world scale in metres, origin at the base, clean normals, PBR textures (base colour, normal, ORM), no hidden geometry, under budget (§5).
3. **Optimise.**
   ```bash
   npx @gltf-transform/cli optimize in.glb public/models/hero.glb --compress meshopt --texture-compress webp
   npx gltfjsx public/models/hero.glb --types --shadows   # typed React component with named nodes
   ```
   Re-check flags against the installed CLI's `--help`.
4. **No model available?** Build the hero procedurally from simple, beautifully lit forms (a glass pebble, an extruded logo, a terrain from real elevation data). A well-lit simple form beats a badly lit complex model.

## 3. Light, materials, colour

- **Environment first.** Light with an HDRI (`<Environment files="/hdr/studio_1k.hdr" />`, self-hosted from Poly Haven) or a studio rig of `Lightformer`s. Add one shadow-casting key light only if the scene needs sharp shadows.
- **Ground it.** `ContactShadows` or `AccumulativeShadows` under any object that sits on something. Floating objects without shadows read as fake.
- **Tone mapping.** `AgXToneMapping` or `NeutralToneMapping` keeps brand colours accurate; ACES pushes saturation. Keep the default sRGB output.
- **Materials.** `meshPhysicalMaterial` with real values: `roughness`, `metalness`, `clearcoat` for paint, `transmission` + `thickness` + `ior` for glass, `sheen` for fabric. Use `MeshTransmissionMaterial` only for hero glass. Transmission refracts what is behind it: on an empty background glass turns grey or black, so give it something to refract. Lit glass (lamps, screens, signs) is an emissive or glow layer under a thin clear shell, with `Bloom` thresholded at 1 so only the light blooms.
- **Colour.** Background and fog match the page canvas so the scene sits *in* the page, not in a box.

## 4. Camera, motion, scroll

- One composed camera per section: fixed FOV 30–40° for products (less distortion), a considered angle, the subject on a thirds line, room for HTML text.
- Pointer adds a small eased tilt (`damp3` on the camera or a rig group, ±3–6°). If you use `OrbitControls`, disable zoom and pan and limit the polar angle; a freely spinning default orbit is a tell.
- Scroll drives the story: one change per section (rotate to show a detail, swap a colour, move into the scene) with `ScrollControls` or a scroll progress value. Text stays HTML and readable.
- `prefers-reduced-motion`: no idle animation, `frameloop="demand"`, scroll jumps to states instead of animating.

## 5. Performance budgets

| Item | Budget |
| :--- | :--- |
| Hero model (compressed) | ≤ 2 MB, hard limit 5 MB |
| Triangles | ≤ 150k mobile, ≤ 500k desktop |
| Textures | ≤ 2048² desktop, 1024² mobile, WebP/KTX2 |
| Draw calls | < 100; merge or `<Instances>` for repeats |
| Frame | 60 fps on a mid laptop; `dpr={[1, 2]}`, `PerformanceMonitor` lowers dpr on slow devices |

Static scenes use `frameloop="demand"`. Pause rendering when the canvas is off screen. Preload the hero model (`useGLTF.preload`). Lazy-load secondary scenes.

## 6. Robustness and accessibility

- Headline, copy and actions are **HTML over or beside the canvas**, never only pixels in WebGL.
- `<Canvas fallback={<img src="/poster.webp" alt="…" />}>` for browsers without WebGL; an error boundary for runtime failures; `Suspense` shows a poster image of the scene, not a full-page spinner.
- The canvas is `aria-hidden` unless it is interactive; interactive 3D (configurator) gets real buttons for every option.
- The page's main task works without the 3D.

## 7. 3D looks that read as generated

| Generated (Kill) | Crafted (Replace) |
| :--- | :--- |
| Grey `meshStandardMaterial` sphere or cube with default light | The product, or a designed form, under HDRI light with shadows |
| Wobbling iridescent "AI blob" (`MeshDistortMaterial`) unrelated to the brand | A shape that comes from the product: its silhouette, its material |
| Floating random torus knots, icosahedrons, stars and particles | One subject, composed, grounded |
| Free-spinning `OrbitControls` with zoom | A composed camera with a small eased pointer tilt |
| Bloom and chromatic aberration everywhere | No post-processing, or subtle SMAA + AO |
| Rainbow gradient background behind the canvas | Scene background equal to the page canvas, or a real environment |
| 3D text for every heading | HTML type; 3D text only as a hero object, if at all |
| Ten-second loading screen | A poster frame instantly, the scene fades in when ready |
