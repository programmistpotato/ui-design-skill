---
name: craft-spatial-3d
description: >-
  Engineers futuristic 3D, optical glass, polarized light/dark splits, smoked
  atmospheric HUDs, inverted luminous focal bento cards, and tactile hatched
  data viz without cheesy purple glassmorphism. Use when building spatial, 3D,
  or translucent next-gen interfaces. Skip for plain editorial or text forms.
---

# Craft: Futuristic 3D, Optical Glass & Spatial Depth

Modern translucency and 3D work when grounded in **physical light, polarized contrast, and disciplined restraint** — never muddy blur slapped on random purple boxes.

* **Owns:** 4-layer optical glass, polarized light/dark rails, smoked atmospheric HUDs, single 3D hero anchors, tactile chart textures, restrained `±6deg` parallax.
* **Defer:** Basic card rims -> [craft-surfaces](../craft-surfaces/SKILL.md); Color floors -> [craft-color](../craft-color/SKILL.md); Recipes -> [award-patterns-and-directions.md](../../references/award-patterns-and-directions.md).

---

## 1. The 4-Layer Optical Glass Stack (Beyond 2021 Blur)

```css
.optical-glass {
  background: rgba(16, 20, 28, 0.56);              /* 1. Smart Diffusion scrim (>= 4.5:1 text contrast) */
  -webkit-backdrop-filter: blur(26px) saturate(185%);
  backdrop-filter: blur(26px) saturate(185%);      /* 2. Refractive optical blur */
  border: 1px solid rgba(255, 255, 255, 0.16);     /* 3. Directional bevel rim */
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.34), 0 16px 40px rgba(0, 0, 0, 0.36);
}
@media (prefers-reduced-transparency: reduce) {
  .optical-glass { -webkit-backdrop-filter: none; backdrop-filter: none; background: rgba(18, 22, 30, 0.96); }
}
```

## 2. Four 2026 Spatial & Futuristic Composition Patterns

1. **Polarized Light/Dark + 3D Telemetry (*Fleeto*):** Pair a frosted alabaster workspace (`#F5F7F5`) with an inverted obsidian right rail (`#0E110E`) framing a crisp studio 3D object and acid-lime (`#B8E93E`) action pills.
2. **Smoked Atmospheric Canvas + Contrast Break (*Surge*):** Float smoked glass telemetry over a warm motion-blurred photographic canvas, interrupted by **one** crisp light-mode card (`#F5F4F2`) as an instant focal anchor.
3. **Obsidian Bento + Inverted Luminous Action Card (*Crypto Swap*):** Set analytics on matte carbon (`#0B0D0C`, `1px rgba(255,255,255,0.08)`), then invert the single primary action module into a luminous mint-lime gradient (`#6CF5A8 -> #8BF56E`) with pitch-black `#080A09` controls.
4. **Depth-Intersected 3D Hero & Tactile Viz:** Sandwich **one** studio 3D object (`z:2`) between oversized background display type (`z:1`) and foreground optical glass chrome (`z:3`); cap pointer tilt at `±6deg` (`perspective: 1200px`, disabled under `prefers-reduced-motion`). Use `45deg` diagonal-hatched capacity caps (`repeating-linear-gradient`), glowing Bezier scrubbers, and tangible unit meters.

| Ban (Dated / Sloppy 3D & Glass) | Replace With (2026 Craft) |
| :--- | :--- |
| Flat blur on every white/purple card | 4-layer optical glass strictly on floating HUD/chrome + Smart Diffusion |
| 5 spinning low-poly 3D widgets | 1 studio-lit 3D focal anchor + restrained `±6deg` parallax |
| All-dark flat Web3 / sci-fi neon clutter | Matte carbon bento + 1 inverted luminous action card or light contrast break |
