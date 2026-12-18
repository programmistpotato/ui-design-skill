---
name: craft-webgl
description: >-
  Engineers real-time WebGL2 and GLSL ES 3.00 hero stages, interactive fluid
  and liquid-metal surfaces, optical reflections, raymarched refractive glass,
  and emergent 3D relief sculptures with strict 60 FPS budgets, adaptive GPU
  scaling, and 3-step fallbacks. Use when the brief calls for an immersive,
  editorial, launch, or creative-tech showcase with real-time shaders. Skip for
  standard CRUD apps, forms, and calm utility dashboards.
---

# Craft: Real-Time WebGL2 & Procedural Shaders

Render light, fluid, refraction, and physical depth **for real** in WebGL2 — tied directly to the page's content and interaction state, never pasted on as generic decoration. Full GLSL ES 3.00 building blocks and engine harness: [webgl-shaders.md](../../references/webgl-shaders.md).

* **Owns:** GLSL ES 3.00 shader pipelines, heightfield/ferrofluid sims, thin-film iridescence, optical water reflections, SDF raymarching, state-driven uniforms, GPU frame-budget throttling, 3-step fallback chains.
* **Defer:** CSS optical glass & spatial UI chrome -> [craft-spatial-3d](../craft-spatial-3d/SKILL.md); Motion timings -> [craft-motion](../craft-motion/SKILL.md); Anti-slop rules -> [anti-ai-slop](../anti-ai-slop/SKILL.md) §4.

---

## 1. Choose the Right Stack & Archetype

Default to **zero-dependency WebGL2 + a single fullscreen triangle (`gl_VertexID`)** for shader stages (~4–12 KB, instant TTI). Reach for Three.js / R3F only when the scene genuinely needs `.glb` meshes, skeletal rigs, or multi-object camera orbits.

| Archetype | Visual Signature | Core Technique | Best For |
| :--- | :--- | :--- | :--- |
| **1. Ferrofluid / Liquid Metal** | Dark obsidian mercury, silver contour highlights, subtle micro-flecks, iridescent oil-slick rim | 2D damped wave grid (`Float32Array` -> `RGBA16F` or FBM) + 16–24 step raymarch + `thinFilm()` + ACES | Creative tech, AI product launches, editorial monographs |
| **2. Emergent 3D Relief** | Sculptural form rising seamlessly from liquid when awakened (`uPresence: 0 -> 1`) | Analytical SDF or baked depth-map heightfield blended into fluid surface + gaze/tilt parallax (`uTurn`) | Interactive agents, audio/voice interfaces, hardware reveals |
| **3. Optical Mirror Horizon** | Real HTML headline & sky reflected dynamically in rippling water | Offscreen 2D canvas uploaded as `uScene` + perspective-warped FBM normals + Fresnel + pointer rings | Outdoor, travel, hospitality, editorial stories |
| **4. Refractive Chromatic Glass** | Floating crystal/lens object with realistic RGB dispersion | SDF `smin` metaballs/prism + 3-offset IOR refraction + studio softbox env lighting | Hardware, audio gear, tactile customizers |
| **5. Atmospheric Caustic Field** | Slow obsidian/parchment mist reacting to scroll & pointer | 3–4 octave domain-warped FBM + subtle dithering grain (kills 8-bit banding) | Calm editorial backdrops behind bold typography |

## 2. Tie the Shader to the UI (Pass the Swap Test)

A shader stage earns its GPU cost only when **interface state drives its uniforms**:
- **`uPointer` (`vec2`) + velocity**: smooth exponential damping (`cur += (target - cur) * 0.08`); inject localized magnetic lift or ripple force, never jittery raw coordinates.
- **`uPresence` / `uState` (`0..1`)**: wake a 3D relief, shift lighting temperature, or open chromatic dispersion when the user activates an interactive mode (click, `[ Space ]`, or voice/audio `uEnergy`).
- **`uScroll` (`0..1`)**: calm parallax scale (`1.0 -> 1.04`) and fade (`opacity -> 0.15`) as the real content enters below the fold.
- **Legibility scrims**: always anchor top (`linear-gradient(rgba(0,0,0,.7), transparent)`) and bottom (`linear-gradient(transparent, rgba(0,0,0,.94))`) scrims plus a crisp `1px` hairline (`rgba(255,255,255,.18)`) separating live telemetry from the stage. Keep all text as real, selectable HTML.

## 3. Non-Negotiable WebGL Production Floor

Every WebGL surface must ship with all six safeguards:

1. **3-Step Fallback Chain:** `WebGL2 -> WebGL1 / Static 2D Canvas -> CSS/Photo backdrop`. Support `?gl=2d` and `?gl=off` query overrides for QA testing.
2. **DPR Cap + Adaptive Scaling:** Cap pixel ratio at `Math.min(devicePixelRatio || 1, 1.75) * quality`. Sample frame deltas over 24 frames; if `> 12` frames exceed `50 ms`, drop `quality` to `0.5` and resize; if still slow, fall back cleanly to a static 2D render.
3. **Zero Offscreen Burn:** Pause `requestAnimationFrame` whenever `IntersectionObserver` reports off-screen OR `document.hidden` is `true`.
4. **Reduced Motion:** Under `prefers-reduced-motion: reduce`, render **one** composed static frame (never a blank black box) and disable continuous pointer/wave animation while keeping UI controls functional.
5. **Context Loss & Resize:** Handle `webglcontextlost` (`e.preventDefault()`, fall back cleanly) and observe container bounds via `ResizeObserver` — never assume `window.innerWidth`.
6. **Filmic Finish:** Always apply **ACES Filmic tone mapping** + `pow(col, vec3(1.0/2.2))` gamma + subtle blue/hash dithering (`±1/255`) so dark gradients never band.

| Ban (WebGL Slop) | Replace With (Crafted WebGL2) |
| :--- | :--- |
| 600 KB Three.js bundle for a spinning purple torus | 5 KB zero-dep WebGL2 fullscreen-triangle shader with studio lighting |
| Neon rainbow plasma or high-saturation cyber grids | Deep neutral obsidian/porcelain ground + specular contour lights + controlled thin-film accent |
| Unthrottled `dpr = 3` loop running while scrolled away | `dpr <= 1.75`, adaptive frame-time scaling, `IntersectionObserver` + `visibilitychange` pause |
| Blank hero when WebGL fails or `reduced-motion` is on | Deterministic 3-step fallback (`WebGL2 -> 2D -> CSS`) + composed static hero frame |
| Text baked into canvas without real DOM equivalents | Real semantic HTML overlay with `>= 4.5:1` contrast over soft top/bottom scrims |
