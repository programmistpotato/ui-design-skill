---
name: apple-design
description: >-
  Token-efficient, anti-AI-slop design engineering skill suite synthesizing
  Apple's 8 principles, Google Material 3 Expressive, AI-lab progressive
  disclosure, and modern 3D/optical glass craft. Apply principles to create
  100% original UI — never clone Apple's skin or any reference 1:1. Use when
  building, polishing, reviewing, stress-testing, or explaining Web, Mobile,
  or Desktop interfaces.
---

# Apple Design Principles & Anti-Slop Suite (`apple-design`)

**Apply principles, never clone skins or references 1:1.** Preserve your product's own brand, domain, and originality while breaking AI-template convergence.

## Step 0: Mandatory 5-Line `<design-lock>` (Run Before Any New UI)

```xml
<design-lock>
1. Direction: [Hairline Swiss | Matte Obsidian | Warm Editorial | Spatial 3D Studio | Tactile Customizer | Polarized Bento | Editorial AI Canvas]
2. Type Pair: [Display face + tracking] x [UI/Body face] + [Mono telemetry]
3. Palette (5 tokens): Canvas / Surface / Rim / Ink / 1 Surgical Accent (zero rainbow slop)
4. Rhythm: [Polarized split / Dot-matrix 3D stage / Pure editorial sheet / Compact 2x2 squircle bento — never 3 identical cards]
5. Signature Beat: [1 intentional 3D, optical glass, M3E shape-morph, or hardware-caliper detail — zero scattered hover noise]
</design-lock>
```

---

## Modular Routing (Progressive Disclosure — Load Only What You Need)

### Domain Skills (`skills/*` — Background Standards, <= 85 Lines Each)

| Skill | Owns |
| :--- | :--- |
| [anti-ai-slop](./skills/anti-ai-slop/SKILL.md) | `<design-lock>`, 12 AI-slop `Kill -> Replace` rules, breaking distributional convergence |
| [apple-principles](./skills/apple-principles/SKILL.md) | Apple's 8 principles (`Purpose` -> `Delight`), subtraction mindset, stack translation |
| [craft-spatial-3d](./skills/craft-spatial-3d/SKILL.md) | 4-layer optical glass, M3E shape morphing, 3D blueprint studios, rotary/caliper HUDs, polarized splits |
| [craft-surfaces](./skills/craft-surfaces/SKILL.md) | Concentric radii (`R_in = R_out - pad`), hairline/layered shadows, optical nudges, chrome-only blur |
| [craft-typography](./skills/craft-typography/SKILL.md) | Editorial serif x tight sans, mono telemetry (`⌘K`), `-0.025em` tracking, `tabular-nums`, `55-72ch` |
| [craft-color](./skills/craft-color/SKILL.md) | 90/10 neutral discipline, soft light ink, luminance-stepped Dark Mode, WCAG contrast |
| [craft-motion](./skills/craft-motion/SKILL.md) | Spring physics, single focal beat, instant `0ms` keys, `scale(0.95+)` enter, Reduce Motion |
| [craft-layout](./skills/craft-layout/SKILL.md) | Break 3-card monotony, `4/8px` proximity, `44px`/`32px` hitboxes, floating toolbars, CLS safety |
| [craft-accessibility-writing](./skills/craft-accessibility-writing/SKILL.md) | 6 blocking WCAG 2.2 checks (`:focus-visible`, keyboard, `200%` zoom) + calm verb UX copy |

### Verb Skills (User-Invoked Procedures) & Tier-3 Resources

| Skill / Resource | When to Load |
| :--- | :--- |
| [design-review](./skills/design-review/SKILL.md) | Review code/PR/screenshot -> Summary, Blocking, Improvements, Craft, Exact Fixes |
| [stress-test](./skills/stress-test/SKILL.md) | Adversarial 12-vector fracture test (`320px`, `200%` zoom, `3x` copy, RTL, `0`/`1k` items) |
| [design-variants](./skills/design-variants/SKILL.md) | Generate 2–3 structurally distinct original explorations from the 10 aesthetic poles |
| [explain-craft](./skills/explain-craft/SKILL.md) | Diagnose why an interface feels human/award-caliber vs. AI-generated |
| [award-patterns-and-directions.md](./references/award-patterns-and-directions.md) | Tier-3 on-demand: Apple, Google M3E, tactile customizer, CSSDA & Dribbble principle taxonomy + 10 directions |
| [examples/](./examples/) · [assets/before-after/](./assets/before-after/) | 3 original interactive 2026 HTML demos + 5 original Before & After comparisons |

---

## Automated Zero-Token Audit

Offload static checks to Python before spending review tokens:
```bash
python3 scripts/audit_design_craft.py <target-path> --strict
```
