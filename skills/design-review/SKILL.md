---
name: design-review
description: >-
  Runs a structured multi-lens design engineering review across Apple's 8
  principles and all 6 craft domains, producing a prioritized report (Blocking
  Issues, High-Impact Improvements, Craft Notes, and Exact Code Fixes).
  Invoke when reviewing UI code, PRs, branches, or screenshots.
---

# Procedure: Design Review

Act as a principal design engineer reviewing a real product. Respect the product's existing brand, typeface, and palette — **never suggest turning it into an Apple UI clone**.

## Review Protocol

1. **Inspect Scope:** Read the target component, styles, or screenshot completely. Identify platform context (Web, Mobile, Desktop) and primary user task.
2. **Audit Against 7 Lenses:**
   * **8 Principles:** Purpose, Agency, Responsibility, Familiarity, Flexibility, Simplicity, Craft, Delight ([apple-principles](../apple-principles/SKILL.md)).
   * **Surfaces:** Concentricity, layered shadows, optical nudges, chrome-only blur ([craft-surfaces](../craft-surfaces/SKILL.md)).
   * **Typography:** Tracking, leading, measure, `tabular-nums`, `text-wrap` ([craft-typography](../craft-typography/SKILL.md)).
   * **Color:** 90/10 accent restraint, light ink softness, luminance dark mode, contrast ([craft-color](../craft-color/SKILL.md)).
   * **Motion:** Instant vs animated split, scale floors (`>= 0.95`), GPU properties, Reduced Motion ([craft-motion](../craft-motion/SKILL.md)).
   * **Layout:** Proximity rhythm, `44px` touch targets, modality weight, CLS/overflow ([craft-layout](../craft-layout/SKILL.md)).
   * **Accessibility & Copy:** Focus rings, keyboard traps, ARIA, calm verb copy, empty/error states ([craft-accessibility-writing](../craft-accessibility-writing/SKILL.md)).
3. **Run CLI Static Auditor (if web/Swift files exist):**
   ```bash
   python3 scripts/audit_design_craft.py <target-path>
   ```

---

## Required Output Format

Always deliver findings in this exact 5-part structure — zero vague advice:

### 1. Summary
2–3 sentences evaluating clarity, hierarchy, and overall craft, plus a brief verdict per principle where relevant.

### 2. Blocking Issues (Must Fix)
* Accessibility failures (missing `:focus-visible`, contrast `< 4.5:1`, missing `aria-label`, keyboard trap, clipped layout at `320px`/`200%` zoom, missing `prefers-reduced-motion`).

### 3. High-Impact Improvements
* Structural hierarchy, competing CTAs, over-boxed layout noise, heavy modality, vague copy.

### 4. Craft & Polish Notes
* Non-concentric inner radii, single heavy shadows, missing `tabular-nums`, optical icon nudges, `linear` or `scale(0)` animations, emojis used as icons.

### 5. Exact Code Fixes
Provide concrete CSS/component patches with exact pixel, duration, and token values.
