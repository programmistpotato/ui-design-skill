---
name: craft-spatial-3d
description: >-
  Engineers original futuristic 3D, 4-layer optical glass, Material 3 Expressive
  shape morphing, polarized light/dark splits, tactile chromatic customizers,
  editorial AI canvases, and hardware-inspired controls without copying any
  reference 1:1 or falling into purple glassmorphism slop. Use when building
  spatial, 3D, or translucent interfaces only when the user explicitly asks
  for them. Skip for ordinary sites, landing pages and forms.
---

# Craft: Futuristic 3D, Optical Glass & Expressive Spatial Depth

> **For real 3D scenes, models and three.js, use [craft-3d-web](../craft-3d-web/SKILL.md). For zero-dependency raw WebGL2 / GLSL ES 3.00 shaders (ferrofluid, volumetric aurora, thin-film optics, procedural stages), use [craft-webgl](../craft-webgl/SKILL.md).** This skill covers CSS-level depth and glass in 2D UI.
>
> **Build it properly or not at all.** Cheap glass (a frosted card over a photo) is one of the most recognisable generated looks. When the brief wants an immersive page, render glass, water or 3D for real (WebGL or canvas) and tie it to the content; see [anti-ai-slop](../anti-ai-slop/SKILL.md) §4.

Synthesize **physical light, polarized contrast, and tactile ergonomics** into original product compositions — **extract principles, never clone a reference 1:1**.

* **Owns:** 4-layer optical glass, M3E shape morphing & floating toolbars, polarized light/dark splits, dot-matrix 3D blueprint stages, analog dials & caliper scrubbers, tactile modifier cards, editorial AI state machines, `±6deg` tilt.
* **Defer:** Basic card rims -> [craft-surfaces](../craft-surfaces/SKILL.md); Color floors -> [craft-color](../craft-color/SKILL.md); Directions -> [award-patterns-and-directions.md](../../references/award-patterns-and-directions.md).

---

## 1. The 4-Layer Optical Glass Stack (Beyond 2021 Blur)

```css
.optical-glass {
  background: rgba(14, 18, 28, 0.58);              /* 1. Smart Diffusion scrim (>= 4.5:1 text contrast) */
  -webkit-backdrop-filter: blur(26px) saturate(185%);
  backdrop-filter: blur(26px) saturate(185%);      /* 2. Refractive optical blur */
  border: 1px solid rgba(255, 255, 255, 0.16);     /* 3. Directional bevel rim */
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.34), 0 18px 40px rgba(0, 0, 0, 0.38);
}
@media (prefers-reduced-transparency: reduce) {
  .optical-glass { -webkit-backdrop-filter: none; backdrop-filter: none; background: rgba(18, 22, 32, 0.96); }
}
```

## 2. Six Original Cross-Pollinated 2026 Craft Patterns (Never Clone 1:1)

1. **Dark Dot-Matrix 3D Studio + Hardware Controls:** Anchor **one** studio-lit 3D object over a quiet dark blueprint grid (`#0B0E14`), flanked by optical glass panels housing analog rotary dials, `45°` diagonal-hatched headroom bars (`repeating-linear-gradient`), and a precision **hardware-caliper timeline scrubber** with vertical ticks and a zoomed active timecode lens.
2. **Category-Breaking Chromatic Customizers + Tactile Modifiers:** Break category color clichés (e.g., electric ultramarine `#2945F5` instead of beige) to frame a mirror-chrome + refractive 3D object, paired with **M3E shape-morphing controls** (squircle `14px` <-> pill `9999px` on state change), floating `+`/`-` ingredient cards, and dashed notched spec tickets.
3. **Polarized Light/Dark + Single-Zone Binary Action Focal Card:** Contrast a calm porcelain/light workspace against an inverted matte-obsidian 3D bay, concentrating primary actions inside **one** saturated focal card with stark **binary squircle buttons** (pitch-dark vs. pure-white) and compact `2×2` squircle bento tiles instead of dense tables.
4. **Atmospheric Canvas + One Crisp Contrast Break:** Float smoked optical glass HUD panels over a warm atmospheric backdrop, then snap focus using **one** opaque light-mode card (`#F5F4F2`) and bespoke physical unit meters.
5. **Editorial AI Reading-as-State-Machine:** Cradle a pure white `#FFFFFF` reading surface inside a soft atmospheric frame; replace chat bubbles with typographic progression (receding muted past text -> bold crisp active commitments) plus **inline contextual AI pills** inside the prose and peripheral frosted chips.
6. **Daylight Spatial 3D + Friendly CAD Gizmos:** Float a matte ceramic/titanium + optical quartz sculpture on `#EEF1F6`, annotated by clean dimension pills (`Ø 118 MM`), a minimal wireframe orientation cube (`FRONT`), and restrained `±6deg` pointer tilt (disabled under `prefers-reduced-motion`).

| Ban (Dated Slop or 1:1 Clones) | Replace With (Original 2026 Craft) |
| :--- | :--- |
| Copying any Dribbble shot's domain/layout 1:1 | Cross-pollinate 2–3 abstract patterns into a fresh domain & palette |
| Flat blur on every purple/white card | 4-layer optical glass strictly on floating HUD/chrome + Smart Diffusion |
| Repetitive chat bubbles or cramped sliders | Typography state machine + inline pills, rotary dials, or caliper scrubbers |
| Rigid static rectangular pill tabs | M3E shape morphing (`14px` <-> `9999px`) + contextual floating toolbars |
