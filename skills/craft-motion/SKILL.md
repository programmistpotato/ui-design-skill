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

## 3. Motion Recipes (copy-paste, Quiet Future)

```css
:root { --ease-sheet: cubic-bezier(0.32, 0.72, 0, 1); }

/* Reveal on scroll: once, small distance, staggered by 60ms */
.reveal { opacity: 0; transform: translateY(16px); transition: opacity 600ms var(--ease-sheet), transform 600ms var(--ease-sheet); transition-delay: calc(var(--i, 0) * 60ms); }
.reveal.in { opacity: 1; transform: none; }

/* Hand-drawn underline that draws itself */
.draw path { stroke-dasharray: 1; stroke-dashoffset: 1; animation: draw 900ms 400ms var(--ease-sheet) forwards; }
@keyframes draw { to { stroke-dashoffset: 0; } }      /* add pathLength="1" on the <path> */

/* Headline words rising in sequence */
.word { display: inline-block; opacity: 0; transform: translateY(0.4em); animation: rise 700ms var(--ease-sheet) forwards; animation-delay: calc(var(--i) * 70ms); }
@keyframes rise { to { opacity: 1; transform: none; } }
```

```js
// One observer for every .reveal; reveal once, then stop watching.
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: 0.15 });
document.querySelectorAll('.reveal').forEach(el => io.observe(el));
```

| Use | Duration | Distance |
| :--- | :--- | :--- |
| Scroll reveal | `500–700ms` | `12–20px` |
| Stagger between siblings | `50–80ms` | — |
| Count-up of a key number | `900–1200ms`, ease-out | once only |
| Hover on cards | colour or shadow only, `200ms` | `0` |

Rules: animate only `opacity`, `transform`, `clip-path`, `stroke-dashoffset`. Reveal once, never on every scroll back. Under `prefers-reduced-motion`, show everything immediately.
