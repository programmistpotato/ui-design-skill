---
name: design-variants
description: >-
  Explores 2-3 genuinely distinct directions for one product, picked from the
  ten visual directions and different hero compositions (never trivial color
  swaps), obeying Apple's principles and accessibility floors. Invoke when
  exploring layout or product directions. Skip when auditing an existing PR.
---

# Procedure: Divergent Design Variants

Never produce trivial color swaps. Generate **2–3 structurally distinct directions** faithful to the user's brand while breaking AI-template convergence.

## Rules
1. **Pick Divergent Directions:** Select 2–3 from [visual directions](../visual-directions/SKILL.md) that all fit the domain but feel different (for a bank: Ink and Lime, Pastel Tiles, Soft Bento). Show them next to the [gallery](../../examples/directions.html).
2. **Vary Structure, Not Just Paint:** Use a different hero or dashboard composition from [polish](../craft-polish/SKILL.md) for each variant, and change hierarchy, rhythm or density.
3. **Pass All Principles & Floors:** Every variant must honor the 8 Apple principles ([apple-principles](../apple-principles/SKILL.md)) and blocking WCAG 2.2 checks.

## Required Output Per Variant
1. **`<design-lock>` Header:** Direction, Type Pair, 5-token Palette, Rhythm, Signature Beat.
2. **ASCII Layout Skeleton:** Clear spatial zones and visual focal point.
3. **Trade-Off Matrix:** Compare variants across *Scannability*, *Information Density*, *Mobile Ergonomics*, and *Cognitive Load*.
4. **Clear Recommendation:** Pick the best fit for the user's primary workflow and explain why.
