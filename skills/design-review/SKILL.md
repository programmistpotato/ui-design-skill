---
name: design-review
description: >-
  Audits UI code, PRs, or screenshots across Apple's 8 principles, all 6 craft
  domains, and the 12 AI-slop tells. Outputs Summary, Blocking Issues,
  High-Impact Improvements, Craft Notes, and Exact Code Fixes. Invoke for UI
  reviews. Skip when generating net-new layouts from scratch.
---

# Procedure: Multi-Lens Design Review

Evaluate the target as a principal design engineer. Preserve the product's brand, typeface, and palette — never suggest turning it into an Apple UI clone.

## Protocol

1. **Inspect Scope:** Read target markup/CSS/screenshots and identify platform context (Web, Mobile, Desktop).
2. **Run 8 Audit Lenses:**
   * **AI-Slop Check:** Flag purple gradients, 3-card monotony, blur-on-cards, buzzwords, decorative `animate-pulse`, emojis in chrome ([anti-ai-slop](../anti-ai-slop/SKILL.md)).
   * **8 Principles:** Purpose, Agency, Responsibility, Familiarity, Flexibility, Simplicity, Craft, Delight ([apple-principles](../apple-principles/SKILL.md)).
   * **Craft Lenses:** Surfaces, Typography, Color, Motion, Layout, Accessibility & Copy.
3. **Run CLI Auditor (when code files exist):**
   ```bash
   python3 scripts/audit_design_craft.py <target-path>
   ```

## Required 5-Part Output Format

1. **Summary:** 2–3 sentences grading hierarchy, originality, and craft.
2. **Blocking Issues (Must Fix):** Missing `:focus-visible`, contrast `< 4.5:1`, missing `aria-label`, keyboard traps, `320px`/`200%` clipping, missing `prefers-reduced-motion`.
3. **High-Impact Improvements:** AI-slop tells, broken section rhythm, competing CTAs, heavy modality, vague copy.
4. **Craft Notes:** Concentric radius deltas, heavy shadows, missing `tabular-nums`, optical nudges, `scale(0)`/`linear` motion.
5. **Exact Code Fixes:** Concrete CSS/component patches with exact numeric values.

## Example Output (for [examples/03-metrics-card/before.html](../../examples/03-metrics-card/before.html))

1. **Summary:** Clear single-metric hierarchy, but the surface relies on blur, a heavy shadow and a gradient, and the figures do not align. Reads as generated.
2. **Blocking:** none (no interactive controls). Add `prefers-reduced-motion` before shipping any animation.
3. **High-impact:**
   * Replace the gradient and `backdrop-filter` card with an opaque surface and a `1px #EAECF0` rim.
   * Remove `animate-pulse` from the delta; show a static `+12.5% vs. October`.
   * Drop emoji from the title.
4. **Craft notes:** proportional digits in the amount column; card and rows share a `12px` radius; rows `scale(1.05)` on hover with `linear` easing.
5. **Exact fixes:**
   ```css
   .card { background: #fff; border: 1px solid #EAECF0; border-radius: 16px; }
   .num  { text-align: right; font-variant-numeric: tabular-nums; }
   tbody tr:hover { background: #FAFAFB; }   /* no transform */
   ```
