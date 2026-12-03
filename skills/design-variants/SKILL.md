---
name: design-variants
description: >-
  Explores 2-3 genuinely distinct UI architectural directions selected from the
  6 non-AI aesthetic poles (never trivial color swaps), obeying Apple's 8
  principles and accessibility floors. Invoke when exploring layout or product
  directions. Skip when auditing an existing PR.
---

# Procedure: Divergent Design Variants

Never produce trivial color swaps. Generate **2–3 structurally distinct directions** faithful to the user's brand while breaking AI-template convergence.

## Rules
1. **Pick Divergent Aesthetic Poles:** Select distinct directions from [award-patterns-and-directions.md](../../references/award-patterns-and-directions.md) (*Hairline Swiss*, *Matte Obsidian*, *Warm Editorial*, *Mono+Acid*, *Technical Brutalist*, *Tactile Spatial*).
2. **Vary Structure, Not Just Paint:** Change hierarchy, section rhythm, disclosure depth, or typography pairing across variants.
3. **Pass All Principles & Floors:** Every variant must honor the 8 Apple principles ([apple-principles](../apple-principles/SKILL.md)) and blocking WCAG 2.2 checks.

## Required Output Per Variant
1. **`<design-lock>` Header:** Direction, Type Pair, 5-token Palette, Rhythm, Signature Beat.
2. **ASCII Layout Skeleton:** Clear spatial zones and visual focal point.
3. **Trade-Off Matrix:** Compare variants across *Scannability*, *Information Density*, *Mobile Ergonomics*, and *Cognitive Load*.
4. **Clear Recommendation:** Pick the best fit for the user's primary workflow and explain why.
