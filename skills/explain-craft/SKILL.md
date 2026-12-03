---
name: explain-craft
description: >-
  Reverse-engineers any UI screenshot or codebase and explains why it feels
  human-crafted, award-caliber, or AI-generated using measurable engineering
  metrics. Invoke to teach or diagnose visual craft. Skip when editing code
  directly.
---

# Procedure: Explain Craft

Reject vague labels (*"clean"*, *"modern"*). Diagnose **why** an interface feels effortless or AI-generated using concrete measurements.

## 6 Measurable Diagnostic Lenses

1. **AI-Slop vs. Intentional Direction:** Does it carry a distinct art direction (parchment/hairline/obsidian/acid), or default Inter + purple gradient + 3 equal cards?
2. **Hierarchy & Eye Path:** How many focal points compete in the first `0.5s`? How do scale, weight, and negative space guide reading order?
3. **Geometry & Optical Truth:** Does `R_outer - padding == R_inner` hold? Are shadows layered low-alpha or harsh? Are asymmetric icons optically nudged?
4. **Typography & Measure:** Is display tracking pulled tight (`-0.02em+`)? Are numbers `tabular-nums`? Is prose bounded (`55–72ch`)?
5. **Surface & Luminance Discipline:** Is Dark Mode stepped by luminance (`#0B -> #16 -> #22`)? Is blur restricted strictly to floating chrome?
6. **Motion & Copy Maturity:** Is there one signature beat instead of noisy hover jitter? Does copy state real metrics and specific verbs?

## Output Format
* **Why It Works (or Reads as AI Slop):** 4–6 concrete, measurement-backed observations.
* **Single Highest-Leverage Craft Upgrade:** The #1 edit delivering the biggest leap in perceived quality.
