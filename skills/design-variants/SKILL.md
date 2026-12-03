---
name: design-variants
description: >-
  Generates 2-3 genuinely distinct, brand-faithful UI architectural variants
  that all obey Apple's 8 principles and hard accessibility floors, complete
  with a trade-off matrix and recommendation. Invoke when exploring design
  directions.
---

# Procedure: Design Variants Exploration

When exploring directions for a screen or component, **never output trivial color swaps**. Produce **2 or 3 structurally distinct designs** that share the user's own brand identity while solving the problem with different hierarchy and density trade-offs.

## Rules for Every Variant
1. **Brand-True:** Keep the user's brand colors, typography, and domain voice — do not turn any variant into an iOS/macOS clone.
2. **Principles-Compliant:** Every variant must pass all 8 Apple principles ([apple-principles](../apple-principles/SKILL.md)) and hard accessibility floors ([craft-accessibility-writing](../craft-accessibility-writing/SKILL.md)).
3. **Distinct Structural Thesis:** Vary information architecture, spatial layout, progressive disclosure, or interaction model — not just border radius.

---

## Archetypal Exploration Axes

Pick the 2–3 axes most relevant to the user's product:

* **Direction A — Quiet / Progressive Disclosure:** Maximum whitespace, single primary flow, secondary details tucked into clean drawers/popovers. Best for onboarding, consumer tools, focused creation.
* **Direction B — High-Density / Keyboard-First:** Compact spacing, multi-pane or split visibility, scannable `tabular-nums` tables, command bar shortcuts. Best for pro dashboards, developer tools, analytics.
* **Direction C — Editorial / Modular Summary:** Bold typographic hierarchy, asymmetric grid tiles encoding priority by size, calm prose rhythm. Best for overview hubs, storefronts, reports.

---

## Required Output Format

For each variant, provide:
1. **Structural Thesis** (1–2 sentences + ASCII layout sketch)
2. **Exact Key Tokens** (type scale, spacing, radii, surface luminance, motion timing)
3. **Trade-Offs** (Scannability, Information Density, Mobile Ergonomics, Cognitive Load)
4. **Clear Recommendation:** State which direction fits the user's primary workflow best and why.
