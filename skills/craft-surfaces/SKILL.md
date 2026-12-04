---
name: craft-surfaces
description: >-
  Enforces surface craft: concentric border radii, hairline
  light (#EAECF0) and matte obsidian (#0C0E12/#1F222A) cards, layered shadows,
  optical icon alignment, and chrome-only blur. Use when styling containers,
  cards, modals, or icons. Skip for color or typography rules.
---

# Craft: Surfaces, Geometry & Optical Alignment

* **Owns:** Corner radius math, rims, layered shadows, optical nudges, SVG stroke parity, chrome-only translucency.
* **Defer:** Color contrast -> [craft-color](../craft-color/SKILL.md); Spacing -> [craft-layout](../craft-layout/SKILL.md).

---

## 1. Concentric Radii (`R_inner = max(0, R_outer - padding)`)

```css
.concentric-parent { --r-outer: 20px; --pad: 12px; border-radius: var(--r-outer); padding: var(--pad); }
.concentric-child  { border-radius: max(0px, calc(var(--r-outer) - var(--pad))); }
```

## 2. Hairline Framing vs. Layered Shadows

```css
/* Option A — Hairline Precision (Untitled UI / Swiss SaaS): clean 1px separation */
.hairline-card { background: #FFFFFF; border: 1px solid #EAECF0; }
.dark .hairline-card { background: #14171F; border: 1px solid #1F222A; }

/* Option B — Tactile Layered Elevation (Spatial Depth): rim + contact + soft ambient */
.elevated-card {
  box-shadow: 0 0 0 1px rgba(0,0,0,0.06), 0 1px 2px rgba(0,0,0,0.04), 0 8px 24px rgba(0,0,0,0.06);
}
.dark .elevated-card {
  box-shadow: 0 0 0 1px rgba(255,255,255,0.08), inset 0 1px 0 rgba(255,255,255,0.06);
}
```

## 3. Optical Alignment & Chrome-Only Blur

* **Optical Nudges:** Shift asymmetric play triangles `+1.5px` right (`translateX(1.5px)`).
* **Icon Parity:** Match SVG stroke (`1.5–2px`, `stroke-linecap="round"`) to adjacent font weight; zero raw emojis in chrome.
* **Blur Restraint:** Most directions need no blur. Use `backdrop-filter` on floating nav and command bars, and on content cards **only** in Airy Glass, where the glass sits over a soft colour field, never over a busy photo. Pair `-webkit-backdrop-filter`, add a `1px` white rim, provide a `prefers-reduced-transparency` solid fallback, and never stack glass on glass.

| Ban | Replace With |
| :--- | :--- |
| Uniform `12px` radius on card and child | `R_inner = max(0, R_outer - padding)` |
| Heavy `box-shadow: 0 16px 32px rgba(0,0,0,0.4)` | `1px` hairline rim or `0.04–0.08` layered ambient shadow |
| `backdrop-filter` on cards over photos | Opaque surface + `1px` rim; glass cards only over a soft colour field (Airy Glass) |
