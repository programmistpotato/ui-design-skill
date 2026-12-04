# React + three.js starter

The starting point the [`craft-3d-web`](../../skills/craft-3d-web/SKILL.md) skill uses for 3D sites: React 19, React Three Fiber 9, drei 10, Vite.

```bash
npm install
npm run dev
```

What is already done: HTML headline and actions over the canvas, studio lighting with `Lightformer`s, AgX tone mapping, a grounded contact shadow, a procedural lamp (glowing frosted globe, clear glass shell, turned aluminium base) composed on the right third, bloom only from the light, a pointer-eased camera with no free orbit, `PerformanceMonitor` lowering resolution on slow devices, a code-split scene, a poster fallback without WebGL or on errors, and reduced-motion support.

Next steps:

1. Put an optimised model in `public/models/hero.glb` (see `src/Model.tsx` for the commands) and render `<Model url="/models/hero.glb" />` instead of `<HeroObject />`.
2. Export a poster frame of the scene to `public/poster.webp` for the loading and no-WebGL states.
3. Change the palette in `styles.css` and the scene background in `Experience.tsx` together.
