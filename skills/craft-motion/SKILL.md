---
name: craft-motion
description: >-
  Enforces restraint-first UI motion: Seedance single-motion-beat rule, instant
  0ms keyboard navigation, exact durations (120-220ms), scale >= 0.95 floor,
  CSS scroll-driven timelines, and Reduce Motion. Use when animating UI states.
  Skip for static layout or color.
---

# Craft: Motion Engineering & Single-Beat Restraint

Great motion clarifies spatial relationships with **one** deliberate focal choreography beat per view — never scattered hover bounces everywhere.

* **Owns:** Motion selection, durations, easing/spring curves, scale floors, GPU properties, Reduce Motion.
* **Defer:** Surface styling -> [craft-surfaces](../craft-surfaces/SKILL.md); Layout -> [craft-layout](../craft-layout/SKILL.md).

---

## 1. Instant vs. Animated Split

| Interaction | Behavior & Timing |
| :--- | :--- |
| Keyboard arrow nav & rapid repeated shortcuts | **Instant (`0ms`)** — sliding highlights lag behind fast key presses |
| Hover tooltips after first tooltip is open | **Instant (`0ms`)** handoff |
| Active button press | `100–140ms`, `scale(0.97)` |
| Toggles, tabs, checkboxes | `150–220ms` (`--ease-snappy`) |
| Popovers, menus, dropdowns | Enter `180–220ms` from `scale(0.96)` at trigger `transform-origin`; exit `120–150ms` |
| Drawers, sheets, scroll-linked reveals | `260–380ms` (`--ease-out-expo` or CSS `animation-timeline: scroll()`) |

## 2. Exact Curves, GPU Only & Reduce Motion

```css
:root {
  --ease-snappy: cubic-bezier(0.2, 0.8, 0.2, 1);
  --ease-out-expo: cubic-bezier(0.22, 1, 0.36, 1);
}
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important; animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important; scroll-behavior: auto !important;
  }
}
```
* **Spring Equivalents:** Snappy `stiffness: 420, damping: 32`; Smooth `stiffness: 300, damping: 32`; animate strictly `transform`, `opacity`, `clip-path`.

| Ban | Replace With |
| :--- | :--- |
| `scale(0)` enter animations or `linear` UI easing | `scale(0.95)`–`scale(0.97)` + `--ease-snappy` / spring |
| Animating `width`/`height`/`top`/`left` or `animate-pulse` badges | GPU-only `transform`/`opacity` + static crisp status pill |
