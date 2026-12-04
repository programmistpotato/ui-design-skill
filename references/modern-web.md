# Modern web platform

Platform features that make interfaces smoother with less code. Use them before reaching for a library; each line says what to do when a browser lacks the feature. Check current support on MDN or caniuse when a feature is central to the flow.

## Motion between states

**View Transitions** for page and state changes (tabs, filters, list to detail):

```js
function go(update) {
  if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) return update()
  document.startViewTransition(update)
}
```
```css
.card-photo { view-transition-name: hero-photo; }          /* the same name on both states morphs the element */
::view-transition-old(root), ::view-transition-new(root) { animation-duration: 350ms; }
@view-transition { navigation: auto; }                     /* same-origin multi-page sites */
```
Without support the update simply happens.

**Entry and exit with `@starting-style`** for popovers, dialogs and new list items:

```css
.toast { transition: opacity .4s, translate .4s, display .4s allow-discrete; }
.toast:popover-open { opacity: 1; translate: 0; }
@starting-style { .toast:popover-open { opacity: 0; translate: 0 12px; } }
```

**Scroll-driven animation** instead of scroll listeners:

```css
@supports (animation-timeline: view()) {
  .reveal { animation: rise linear both; animation-timeline: view(); animation-range: entry 0% cover 30%; }
  .progress { animation: grow linear; animation-timeline: scroll(root); transform-origin: left; }
}
@keyframes rise { from { opacity: 0; translate: 0 24px; } }
@keyframes grow { from { scale: 0 1; } }
```
Fallback: an IntersectionObserver that adds a class, or no animation.

## Layout

- **Container queries** so a card adapts to its slot, not the window: `.k-card { container-type: inline-size }` then `@container (width < 22rem) { … }`.
- **Subgrid** to align card internals across a row: `grid-template-rows: subgrid`.
- **`:has()`** for parent state without JavaScript: `.field:has(input:invalid) { … }`, `.k-card:has(.k-delta.down) { … }`.
- **Anchor positioning** for tooltips and chips pinned to an element: `anchor-name: --price; position-anchor: --price; top: anchor(bottom)`. Fallback: absolute positioning from JavaScript.
- **`text-wrap: balance`** on headings and **`pretty`** on paragraphs.

## Colour

- **OKLCH** for accents that keep their lightness across hues: `--accent: oklch(58% .2 264)`.
- **`color-mix()`** for tints and hovers from one token: `color-mix(in oklch, var(--accent) 14%, var(--surface))`.
- **`light-dark()`** with `color-scheme: light dark` for one token set with two themes.

## Components without libraries

- **Popover API**: `<button popovertarget="menu">` and `<div id="menu" popover>`; light dismiss and top layer for free.
- **`<dialog>` with `showModal()`** for modals: focus trapping and Esc are built in.
- **Customisable select** (`appearance: base-select`) where supported; otherwise the native select styled as a pill.
- **`<details name="group">`** for exclusive accordions.

## Libraries worth adding when the task needs them

| Need | Choice |
| :--- | :--- |
| Springs, gestures, layout animation in React | Motion (`motion/react`) |
| Accessible primitives | Radix, Base UI, React Aria |
| Pre-built components on Tailwind | shadcn/ui with `tokens/shadcn.css` |
| Utility CSS | Tailwind CSS v4 with `tokens/tailwind.css` |
| 3D | three.js with React Three Fiber and drei ([3D on the web](../skills/craft-3d-web/SKILL.md)) |
| Smooth scroll on long, art-directed pages | a small wheel easing like `examples/saturn-src/src/smoothWheel.ts`; keep keyboard and touch native |

Every effect respects `prefers-reduced-motion` and `prefers-reduced-transparency`, and every interaction works without it.
