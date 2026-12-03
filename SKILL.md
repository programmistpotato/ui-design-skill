---
name: apple-design
description: >-
  Principles-first UI/UX design engineering skill suite synthesizing Apple's 8
  core design principles (Purpose, Agency, Responsibility, Familiarity,
  Flexibility, Simplicity, Craft, Delight) with modular precision craft skills
  for Web, Mobile, and Desktop. Apply the principles without cloning Apple's
  visual skin. Use when designing, polishing, reviewing, stress-testing, or
  explaining any interface.
---

# Apple Design Principles & Craft Suite (`apple-design`)

**Apply the principles, never clone the skin.**

This suite extracts the underlying engineering and ergonomic principles behind great Apple software — **Purpose, Agency, Responsibility, Familiarity, Flexibility, Simplicity, Craft, and Delight** — and pairs them with exact, composable design-engineering rules for **any brand, any typeface, and any stack** (Web, React/Tailwind, Vue, Flutter, React Native, Electron, Tauri, or Native).

Never overwrite a product's own identity with fake iOS Dynamic Islands, macOS traffic lights, or hardcoded Apple blue unless the user explicitly asks for native Apple platform chrome.

---

## Modular Skill Architecture (Domain vs. Verb)

Load only the skill you need for the task at hand:

### Domain Skills (Background Engineering Standards)

| Skill | Owns |
| :--- | :--- |
| [apple-principles](./skills/apple-principles/SKILL.md) | Apple's 8 design principles (`Purpose -> Delight`), subtraction mindset, cross-platform translation |
| [craft-surfaces](./skills/craft-surfaces/SKILL.md) | Concentric radii (`R_in = R_out - pad`), layered ambient/contact shadows, hairline rims, optical nudges, chrome-only blur |
| [craft-typography](./skills/craft-typography/SKILL.md) | Optical tracking (`-0.025em` display), `55-72ch` measure, `tabular-nums`, `text-wrap: balance/pretty` for **any font** |
| [craft-color](./skills/craft-color/SKILL.md) | Neutral canvas + 1-accent discipline (`90/10`), soft light ink, luminance-driven Dark Mode, WCAG contrast |
| [craft-motion](./skills/craft-motion/SKILL.md) | Instant vs. animated split, exact durations (`120-220ms`), scale floors (`>= 0.95`, never `0`), GPU-only props, Reduce Motion |
| [craft-layout](./skills/craft-layout/SKILL.md) | `4/8px` proximity rhythm, `44px` touch / `32px` desktop hit targets, modality ladder, CLS & flex safety |
| [craft-accessibility-writing](./skills/craft-accessibility-writing/SKILL.md) | Blocking WCAG 2.2 floors (`:focus-visible`, keyboard, `200%` zoom) + calm, verb-named UX copy & empty states |

### Verb Skills (User-Invoked Procedures)

| Skill | Procedure |
| :--- | :--- |
| [design-review](./skills/design-review/SKILL.md) | Multi-lens UI/PR/screenshot audit -> Summary, Blocking Issues, Improvements, Craft Notes, Exact Fixes |
| [stress-test](./skills/stress-test/SKILL.md) | 12-vector fracture test (`320px`, `2560px`, `200%` zoom, `3x` text, RTL, empty/`1,000+` items, keyboard, reduced motion) |
| [design-variants](./skills/design-variants/SKILL.md) | Explore 2–3 genuinely distinct architectural directions (not color swaps) with trade-off analysis |
| [explain-craft](./skills/explain-craft/SKILL.md) | Reverse-engineer why an interface feels polished or awkward using measurable craft metrics |

---

## The 10-Line Non-Negotiable Craft Floor

1. **Preserve the brand:** Keep the product's own palette and typeface; apply principles, not Apple's skin.
2. **Concentric corners:** `R_inner = max(0, R_outer - padding)` on every nested container.
3. **Layered surfaces, zero clutter:** `1px` low-alpha rim + ambient/contact shadow in Light Mode; luminance step-up + top rim in Dark Mode.
4. **Chrome-only blur:** Never blur content cards or rows; never stack glass on glass; always include `-webkit-backdrop-filter` + `prefers-reduced-transparency`.
5. **Optical & numeric polish:** `tabular-nums` on numbers, `text-wrap: balance` on headings, `-0.02em`+ tracking on large titles, optical icon nudges.
6. **Zero emoji UI chrome:** Never put raw emojis inside `<button>` or `<nav>` — use uniform vector icons matching text stroke weight.
7. **Scale floors & instant keys:** Enter popovers from `scale(0.96)` (never `0`); zero `linear` UI transitions; keep rapid keyboard nav instant (`0ms`).
8. **Hit targets & proximity:** `44x44px` minimum on touch (`32px` dense desktop); group with whitespace before adding borders.
9. **Blocking accessibility:** Visible `:focus-visible`, full `Esc`/`Tab`/Arrow support, `>= 4.5:1` text contrast, `200%` zoom survival, `prefers-reduced-motion`.
10. **Calm, specific copy:** Imperative verb buttons (`Delete Project`), never `"Are you sure? Yes/No"`; purposeful empty states.

---

## Automated Static Auditor & Visual Reference

* Run the brand-agnostic CLI auditor on any web or Swift project:
  ```bash
  python3 scripts/audit_design_craft.py <path-to-src> --strict
  ```
* Inspect visual Before & After principle transformations in [assets/before-after/](./assets/before-after/).
