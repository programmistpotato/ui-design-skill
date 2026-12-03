---
name: stress-test
description: >-
  Adversarially stress-tests any UI component or layout against real-world
  fracture vectors (320px width, 200% zoom, 3x text length, RTL, empty/1000+
  data states, rapid clicks, and reduced-motion/dark mode). Invoke to harden UI
  before shipping.
---

# Procedure: UI Stress Test

Assume the layout looks fine on a clean `1440px` desktop with short English dummy text — then deliberately try to break it across every edge case Apple's **Flexibility** and **Responsibility** principles demand.

## The 12-Vector Fracture Matrix

Inspect or simulate all 12 vectors on the target component/screen:

| # | Fracture Vector | What Breaks | Required Defensive Fix |
| :--- | :--- | :--- | :--- |
| 1 | **`320px` Narrow Mobile** | Horizontal scrollbars, clipped nav buttons | Flex wrap, fluid padding, hide non-essential metadata |
| 2 | **`2560px` Ultrawide** | `140ch` unreadable text lines, stretched cards | `max-width: 65ch` on prose, bounded container width |
| 3 | **`200%` Text Zoom** | Clipped labels inside fixed-height buttons/rows | Replace `height` with `min-height`; use `rem` |
| 4 | **`3x` Copy / Long Unbroken URLs** | Text pushes sibling icons off-screen | Add `min-width: 0` on flex children + `overflow-wrap: anywhere` |
| 5 | **RTL Mirroring (`dir="rtl"`)** | Hardcoded `margin-left` / directional arrows | Use CSS logical props (`margin-inline-start`, `inset-inline-end`) |
| 6 | **Empty State (`0` items)** | Blank white/dark void | Render clear icon + title + 1-line next step + CTA |
| 7 | **Extreme Density (`1,000+` items)** | Browser lag, unscrollable modal | Virtualize list, sticky header, bounded `max-height` + scroll |
| 8 | **Single / Partial Item (`1` item)** | Awkward lonely orphan grid column | Graceful alignment or balanced width rule |
| 9 | **Rapid Double-Click / Interruption** | Duplicate submits, stuck animations | Disable/debounce submit, interruptible CSS/spring transitions |
| 10 | **Keyboard-Only Navigation** | Unreachable actions, `Esc` fails, lost focus | Visible `:focus-visible`, `Esc` handler, focus restoration |
| 11 | **Slow / Failed Network** | Layout jump (CLS) or silent fail | Reserved skeleton dimensions + human error banner with `Retry` |
| 12 | **Dark Mode + Reduced Motion/Transparency** | Invisible dark borders, dizzying zoom | Semantic luminance layers + `@media (prefers-reduced-*)` |

---

## Output Format
List only the vectors where the target actually breaks or degrades, rated `CRITICAL` / `MODERATE`, with the exact CSS/JS/markup patch for each fracture.
