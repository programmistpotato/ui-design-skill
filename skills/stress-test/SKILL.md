---
name: stress-test
description: >-
  Adversarially stress-tests any UI across 12 fracture vectors (320px width,
  2560px stretch, 200% zoom, 3x copy, RTL, empty/1k data, rapid clicks,
  keyboard-only, slow network, dark/reduced-motion). Invoke to harden UI.
  Skip for pure aesthetic direction exploration.
---

# Procedure: 12-Vector UI Stress Test

Assume the UI looks clean at `1440px` with short English text — then deliberately break it across real-world constraints.

## Fracture Matrix

| # | Vector | Common Breakage | Defensive Fix |
| :--- | :--- | :--- | :--- |
| 1 | `320px` Narrow Mobile | Horizontal scroll, clipped nav | Wrap flex rows, fluid padding, hide secondary meta |
| 2 | `2560px` Ultrawide | `130ch` unreadable lines | `max-width: 65ch` prose, bounded max-width container |
| 3 | `200%` Text Zoom | Clipped labels in fixed-height buttons | Replace `height` with `min-height`; use `rem` |
| 4 | `3x` Copy / Long URLs | Text shoves icons off-screen | `min-width: 0` on flex children + `overflow-wrap: anywhere` |
| 5 | RTL (`dir="rtl"`) | Backwards arrows / `margin-left` | Logical CSS (`margin-inline-start`, `inset-inline-end`) |
| 6 | Empty (`0` items) | Blank void | Monochrome icon + 3-word title + 1-line guide + CTA |
| 7 | Extreme (`1,000+` items) | Lag, trapped scroll | Virtualize list, sticky header, `max-height` + scroll |
| 8 | Single (`1` item) | Awkward orphan grid slot | Graceful alignment / balanced span |
| 9 | Rapid Double-Click | Duplicate submits, stuck motion | Disable/debounce submit, interruptible transitions |
| 10 | Keyboard-Only | Unreachable controls, `Esc` fails | `:focus-visible`, `Esc` close, focus trap & restore |
| 11 | Slow / Failed Network | Layout jump (CLS), silent fail | Reserved `aspect-ratio`/skeleton + human error + `Retry` |
| 12 | Dark + Reduced Prefs | Invisible borders, jarring zoom | Luminance steps + `@media (prefers-reduced-*)` |

## Output
Report only vectors where the target breaks, rated `CRITICAL` / `MODERATE`, with exact CSS/markup patches.
