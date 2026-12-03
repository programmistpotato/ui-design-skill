---
name: craft-motion
description: >-
  Enforces precision UI motion engineering: deciding what animates vs stays
  instant, exact durations, easing/spring curves, scale floors (never 0),
  GPU-only properties, interruptibility, and Reduce Motion safeguards.
---

# Craft: Motion Engineering & Restraint

Great motion clarifies spatial relationships and confirms action without ever making the user wait.

## Scope
* **Owns:** Animation decisions, durations, easing/spring curves, scale floors, transform origins, and Reduce Motion fallbacks.
* **Does Not Own:** Static surface geometry ([craft-surfaces](../craft-surfaces/SKILL.md)) or layout structure ([craft-layout](../craft-layout/SKILL.md)).

---

## 1. What Animates vs. What Stays Instant

| Interaction | Behavior | Timing |
| :--- | :--- | :--- |
| Keyboard list/menu arrow navigation | **Instant** (no laggy sliding highlight on fast key repeats) | `0ms` |
| Hover tooltips after first tooltip is open | **Instant** handoff (`0ms` delay) | `0ms` |
| Active button press compression | Subtle crisp tactile feedback (`scale(0.97)`) | `100–140ms` |
| Toggles, segmented tabs, checkboxes | Fast snappy settle | `150–220ms` |
| Popovers, dropdowns, context menus | Enter `180–220ms` (`scale(0.96 -> 1)`); exit faster `120–150ms` | `120–220ms` |
| Drawers, sheets, shared-layout expansion | Smooth critically damped settle | `260–380ms` |

---

## 2. Exact Curves, Scale Floors & Transform Origins

* **Never Scale From `0`:** Real objects don't materialize from zero pixels. Popovers and menus start from **`scale(0.95)` to `scale(0.97)`** paired with `opacity: 0 -> 1` and `transform-origin` anchored at the trigger edge.
* **Never Use `linear` for Interactive UI:** Reserve `linear` strictly for continuous spinners or progress tickers.
* **Approved Curves:**
  ```css
  :root {
    --ease-snappy: cubic-bezier(0.2, 0.8, 0.2, 1);    /* Toggles, tabs, button presses */
    --ease-out-expo: cubic-bezier(0.22, 1, 0.36, 1);  /* Popovers, drawers, sheets */
  }
  ```
* **Spring Equivalents (Framer Motion / SwiftUI):**
  * Snappy control: `stiffness: 420, damping: 32` / `.snappy`
  * Smooth surface: `stiffness: 300, damping: 32` / `.smooth`
* **Interruptibility & GPU Only:** Animate strictly `transform`, `opacity`, and `clip-path` — never `width`, `height`, `top`, or `left` during transitions. Ensure opening modals/drawers can be interrupted mid-flight without snapping abruptly.

---

## 3. Mandatory Reduce Motion Safeguard

```css
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
}
```
Replace spatial slides, parallax, and zoom transitions with quiet `opacity` crossfades (`150–180ms`) when `prefers-reduced-motion` is enabled.
