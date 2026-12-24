---
name: craft-webgl
description: >-
  Build and review WebGL2 and GLSL ES 3.00 scenes that respond to a product,
  a place or a selected work. Covers procedural terrain, water, aurora,
  displacement, thin-film optics, instanced geometry, audio controls,
  rendering budgets, motion preferences and resilient fallbacks.
  Use for real-time graphics, visual instruments and interactive showcases.
  Skip ordinary dashboards, forms and static content.
---

# WebGL in a working page

Start with the visitor's action. Pick the part that benefits from depth, changing light or simulation. A still, a sketch or the product's own interface can carry the rest of the page.

## Decide what changes

Write one sentence in the design lock linking **action → state → visible consequence**. Give the subject a recognisable silhouette at rest. Decide where type and controls can sit before placing the camera. Check the brightest and darkest frames at phone width.

| When the visitor… | Draw… | Keep in HTML… |
| --- | --- | --- |
| Auditions an instrument | The moving part, registered to the hardware. Use the same parameters for sound, labels and geometry. | Native controls, frequency, power and specs |
| Explores a place | A horizon with distance cues, a foreground, one light source and consistent reflections. | Forecast, time selection, availability and booking |
| Changes projects | A form that describes the work. Change how parts fit together, which materials catch the light and where the camera rests. | Project name, caption, index and case navigation |

Choose the composition independently for each brief. The [instrument](../../examples/maren-audio.html) needs just a small circular canvas. The [fjord](../../examples/aurora-observatory.html) fills the view. The [portfolio](../../examples/editorial-webgl.html) pairs an instanced mesh with a changing caption.

## Choose a rendering method

- **Field of light, surface or water.** Use a fullscreen triangle inside the chosen bounds. Put static terrain or artwork in a texture. Derive water from the same scene, including the shoreline and lights.
- **Repeating physical parts.** Build a single mesh with a readable cross-section. Use instancing and a depth buffer for occlusion. Check the silhouette at the extremes of drag and animation.
- **Liquid metal or relief.** Inspect the unlit height or normals first. Use a defined key, an edge light and a dark reflection. Reserve dispersion for materials that show it. Use a bounded heightfield solver for waves that persist after touch.
- **Authored assets and camera rigs.** Use [3D on the web](../craft-3d-web/SKILL.md) when a model, animation or material library will do the job more faithfully.

See [shader recipes](../../references/webgl-shaders.md) for the lighting, refraction and wave examples. Reuse the [tested lifecycle](../../examples/shader-stage.js) independently of a scene's composition.

## Interaction and cost

1. Bind inputs to real state. Match units, sign, range and reset behaviour to the object. Preserve native keyboard controls and vertical scrolling. Never start sound on page load or pointer movement.
2. Use elapsed seconds for movement. Interpolate with `1 - exp(-rate * dt)`. Clamp long gaps and reset the clock after suspension. Interpolate height samples when switching integer wave modes.
3. Budget **total pixels** as well as device pixel ratio. Measure on the target device. Reduce texture cost, repeated work or resolution before switching to a still. Keep frame counters and renderer labels in development tools.
4. Cancel the frame loop when hidden, outside the viewport or covered by a full-screen view. In reduced motion, show a composed frame and redraw once per explicit state or size change. Offer pause for continuous motion.
5. Handle failure to acquire, compile or link. On context loss show a state-matched still on a separate canvas or CSS background. Recreate programs, buffers and textures on restoration. Keep selection, focus and primary actions usable throughout.

## Review the result

- Freeze the opening frame, the active state and a narrow layout. Hide the logo. Can someone tell what the page is for and what changed? Compare with the last example. If the same navigation, orb, panel and headline still fit, change the composition or interaction.
- Check every visible claim. Remove decorative coordinates, fabricated live readings, unexplained counters and shader descriptions from visitor copy. Label sample data. Use a scrim only where moving light would interfere with text.
- Try touch, keyboard, reduced motion, resize, context loss and both fallback modes. In this repository run `python3 scripts/test_webgl.py` with Playwright and Chrome. Then do the [self-check](../../SKILL.md#self-check): it measures text over the canvas pixel by pixel, photographs the scene screen by screen as you scroll, and reports when the first view keeps moving with reduced motion on.
