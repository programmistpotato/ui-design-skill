---
name: apple-design
description: >-
  Applies Apple's design principles (hierarchy, restraint, physical motion,
  craft) to web, mobile and desktop UI without copying Apple's visual style, and
  keeps generated interfaces from converging on template defaults. Use when
  building, polishing, reviewing, stress-testing or explaining an interface.
  Skip for backend-only work.
---

# Apple Design (`apple-design`)

Apply principles, not skins. Keep the product's own brand, typeface and palette.

## Step 0: Write a design lock before any new UI

Five lines, before markup. This is what stops the output regressing to the statistical average.

```xml
<design-lock>
1. Direction: [Hairline Swiss | Matte Obsidian | Warm Editorial | Spatial 3D Studio | Tactile Customizer | Polarized Bento | Editorial AI Canvas]
2. Type pair: [display face + tracking] x [UI face] + [mono for metadata]
3. Palette: canvas / surface / rim / ink / one accent
4. Rhythm: [how sections differ in density; never three identical cards]
5. Signature beat: [one deliberate motion, depth or craft detail]
</design-lock>
```

Worked example (invoicing app, from [examples/01-landing-hero](./examples/01-landing-hero/)):

```xml
<design-lock>
1. Direction: Warm Editorial
2. Type pair: Iowan Old Style / Georgia -0.025em x system sans + SF Mono labels
3. Palette: #F6F3EE / #FFFFFF / #E4DED3 / #1B1A17 / #1B56FF
4. Rhythm: open-stage hero with sample invoice -> hairline ledger rows
5. Signature beat: invoice total counts up once on load, skipped under reduced motion
</design-lock>
```

## Routing: load only what the task needs

**Domain skills** (`skills/*`, background standards)

| Skill | Owns |
| :--- | :--- |
| [anti-ai-slop](./skills/anti-ai-slop/SKILL.md) | Design lock, twelve generated-UI tells with replacements |
| [apple-principles](./skills/apple-principles/SKILL.md) | Apple's eight principles, translated per stack |
| [craft-surfaces](./skills/craft-surfaces/SKILL.md) | Concentric radii, hairlines, layered shadows, chrome-only blur |
| [craft-typography](./skills/craft-typography/SKILL.md) | Pairing, tracking, measure, `tabular-nums`, wrapping |
| [craft-color](./skills/craft-color/SKILL.md) | Neutral canvas, one accent, dark mode, contrast |
| [craft-motion](./skills/craft-motion/SKILL.md) | Springs, one focal beat, scale floors, reduced motion |
| [craft-layout](./skills/craft-layout/SKILL.md) | Rhythm, spacing, hit targets, layout shift |
| [craft-spatial-3d](./skills/craft-spatial-3d/SKILL.md) | Layered glass, shape morphing, 3D stages |
| [craft-accessibility-writing](./skills/craft-accessibility-writing/SKILL.md) | Blocking WCAG 2.2 checks and UI copy |

**Procedures** (invoked on request)

| Skill | Use when |
| :--- | :--- |
| [design-review](./skills/design-review/SKILL.md) | Reviewing code, a PR or a screenshot |
| [stress-test](./skills/stress-test/SKILL.md) | Probing narrow widths, zoom, long copy, RTL, empty and huge lists |
| [design-variants](./skills/design-variants/SKILL.md) | Exploring two or three structurally different directions |
| [explain-craft](./skills/explain-craft/SKILL.md) | Explaining why an interface feels considered or generated |

**Reference and examples**

| File | Use when |
| :--- | :--- |
| [award-patterns-and-directions.md](./references/award-patterns-and-directions.md) | Choosing a direction; read on demand only |
| [examples/](./examples/) | You need a concrete before/after for a rule. Each pair lists the rule behind every change |

## Audit before reviewing

Run the static checker first so review tokens go to judgement, not to finding missing focus rings.

```bash
python3 scripts/audit_design_craft.py <path> --strict
```

## Calibrating

The examples show the size of change to aim for: structural decisions first (copy, rhythm, hierarchy), then surfaces and type, then motion. If a result still looks generic after the design lock, the lock was generic; change the direction, not the colours.
