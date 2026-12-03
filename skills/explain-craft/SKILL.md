---
name: explain-craft
description: >-
  Reverse-engineers any UI screenshot or codebase and explains why it feels
  refined, trustworthy, or awkward using measurable design engineering metrics
  (concentricity, luminance, tracking, optical nudges, motion, and cognitive
  load). Invoke to teach or diagnose design craft.
---

# Procedure: Explain Craft

Instead of vague praise (*"looks clean"*, *"feels modern"*), dissect **exactly why** an interface feels effortless or subtly broken in concrete, reproducible engineering terms.

## Diagnostic Breakdown Protocol

Analyze the target across these 6 measurable dimensions:

1. **Hierarchy & Eye Path (Simplicity / Purpose):**
   * Count how many visual focal points compete in the first `0.5s` scan. Explain how scale, weight contrast, and proximity establish a clear reading order.
2. **Geometry & Optical Truth (Craft):**
   * Measure outer vs. inner border radius delta (`R_outer - padding == R_inner`?), shadow layering vs. harsh single borders, and any optical centering offsets on asymmetric icons.
3. **Typography & Measure:**
   * Evaluate heading tracking (`-0.02em` vs. loose default), line-height breathing room, line measure (`55–72ch`?), and whether numbers align cleanly (`tabular-nums`).
4. **Surface & Luminance Discipline:**
   * Inspect canvas-to-card contrast, Light ink softness vs. `#000`, Dark Mode luminance stepping, accent restraint (`90/10` rule), and whether blur/glass is restricted strictly to floating chrome.
5. **Interaction & Motion Feel (Agency / Delight):**
   * Check whether controls feel responsive (enter from `0.95+` not `0`, GPU-only `transform`/`opacity`, instant keyboard navigation vs. sluggish transitions, `Undo` safety).
6. **Edge-Case & Copy Maturity (Responsibility / Familiarity):**
   * Assess microcopy specificity, focus affordances, and whether the design survives `200%` text scaling or `320px` widths.

---

## Output Format
* **Why It Works (or Breaks):** Concrete observations tied to exact measurements/principles.
* **The Single Highest-Leverage Craft Upgrade:** The #1 change that produces the biggest jump in perceived quality.
