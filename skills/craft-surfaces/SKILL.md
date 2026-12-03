---
name: craft-surfaces
description: >-
  Enforces surface craft: concentric border radii, layered ambient/contact
  shadows, crisp hairline rims, optical alignment, icon weight matching, and
  translucent chrome restraint. Use when styling cards, modals, buttons,
  toolbars, or icons in any UI codebase.
---

# Craft: Surfaces, Geometry & Optical Alignment

Surfaces feel expensive when nested corners align mathematically, edges separate cleanly without harsh borders, and icons sit optically balanced next to text.

## Scope
* **Owns:** Corner radius math, elevation shadows, hairline borders, optical icon nudges, SVG stroke discipline, and translucent/glass restraint.
* **Does Not Own:** Color palettes ([craft-color](../craft-color/SKILL.md)), typography ([craft-typography](../craft-typography/SKILL.md)), or spacing rhythm ([craft-layout](../craft-layout/SKILL.md)).

---

## 1. Concentric Border Radii

Nested rounded shapes must share a single center of curvature:

$$R_{\text{inner}} = \max(0,\ R_{\text{outer}} - \text{padding})$$

* **Example:** A `24px` card with `12px` padding requires `12px` inner buttons/tiles (`24 - 12 = 12`). If padding is `20px` inside a `24px` card, inner elements use `4px` or `9999px` pill geometry.
* **CSS Helper:**
  ```css
  .concentric-parent {
    --r-outer: 20px;
    --pad: 12px;
    border-radius: var(--r-outer);
    padding: var(--pad);
  }
  .concentric-child {
    border-radius: max(0px, calc(var(--r-outer) - var(--pad)));
  }
  ```

---

## 2. Layered Shadows & Hairline Rims (Never Harsh Borders)

Single heavy `box-shadow` declarations look muddy. Combine a `1px` hairline ring with a tight contact shadow and a wide low-alpha ambient shadow:

```css
/* Light mode elevated card */
.surface-card {
  box-shadow:
    0 0 0 1px rgba(0, 0, 0, 0.06),
    0 1px 2px rgba(0, 0, 0, 0.04),
    0 8px 24px rgba(0, 0, 0, 0.06);
}

/* Dark mode elevated card (luminance + top specular rim, no black drop shadow) */
.dark .surface-card {
  box-shadow:
    0 0 0 1px rgba(255, 255, 255, 0.08),
    inset 0 1px 0 rgba(255, 255, 255, 0.06);
}
```

---

## 3. Optical Alignment & Icon Discipline

* **Optical Centering:** Geometric bounding boxes lie on asymmetric shapes. Nudge play triangles `+1px` to `+2px` horizontally (`translateX(1px)`) so they feel centered inside circles.
* **Stroke Weight Matching:** Pair icon stroke thickness (`1.5px–2px`, `stroke-linecap="round"`, `stroke-linejoin="round"`) with the weight of adjacent text. Never mix solid, thin, and duotone icon sets on the same toolbar.
* **Zero Emoji UI Chrome:** Never use raw emojis inside `<button>`, `<nav>`, or settings rows. Use crisp monochrome vector icons.

---

## 4. Translucent / Glass Chrome Restraint

* **Chrome Only:** Apply `backdrop-filter` blur strictly to **floating navigation** (sticky headers, floating toolbars, command palettes, popovers). **Never** apply blur to content cards, list rows, or stacked modals over blur (no glass-on-glass).
* **Compatibility & Contrast:** Always pair `-webkit-backdrop-filter` with `backdrop-filter`, guarantee $\ge 4.5:1$ foreground contrast over scrolling content, and include a solid opaque fallback under `@media (prefers-reduced-transparency: reduce)`.
