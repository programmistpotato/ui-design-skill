---
name: ui-design
description: >-
  Designs and reviews interfaces using Apple's principles: clarity, restraint,
  precision and physical motion, with a default "Quiet Future" look (simple,
  light, minimal, quietly futuristic) that does not read as AI-generated.
  Translates vague requests ("make it clean", "сделай красиво", "like Apple")
  into concrete decisions. Use when building, polishing, reviewing or explaining
  web, mobile or desktop UI. Skip for backend-only work.
---

# UI Design Skill

*Designed by an agent. Looks like it wasn’t.*

Apply Apple's principles, never Apple's skin. Keep the product's own brand.

## The order of work

1. **Read the brief.** Turn every adjective into a decision with [read-the-brief](./skills/read-the-brief/SKILL.md). Don't ask what you can sensibly assume; state the assumption instead.
2. **Pick a direction.** No style given → [quiet-future](./skills/quiet-future/SKILL.md). A clear product type → the matching row in [design-recipes](./skills/design-recipes/SKILL.md).
3. **Write the design lock** (below), before any markup.
4. **Compose** with four to six [patterns](./skills/craft-patterns/SKILL.md). Write real, specific content.
5. **Check** against [anti-ai-slop](./skills/anti-ai-slop/SKILL.md) (including §3 "Human tells"), then run the auditor.

## The design lock

```xml
<design-lock>
1. Direction: [Quiet Future | a design-recipes row | your own, named]
2. Type: [display face, weight, tracking] x [UI face] + [mono for labels]
3. Palette: canvas / surface / rim / ink / one accent
4. Rhythm: [how sections differ in density; never three identical cards]
5. Signature: [one motion beat] + [one human-made detail]
</design-lock>
```

Worked example ([examples/finance-dashboard.html](./examples/finance-dashboard.html)):

```xml
<design-lock>
1. Direction: Quiet Future
2. Type: system grotesque 500 at -0.045em x tabular figures + mono labels
3. Palette: #F3F5F9 / #FFFFFF / #E3E7EE / #0E1014 / #2B50FF
4. Rhythm: accent balance card + quiet side card -> chart beside a category list -> activity and goals
5. Signature: balance counts up once; one hand-drawn spark on the balance card
</design-lock>
```

## Five rules that decide most outcomes

1. **One thing first.** Every screen has one focal element: a number, a product, or a headline. Everything else steps back.
2. **One accent, once.** One filled accent object per view. The rest is canvas, ink and tints.
3. **Medium weight, tight tracking.** Display at `500` and `-0.045em` reads confident and light; `700` reads loud.
4. **Nest, don't box.** Shell → canvas → card, each radius smaller by the padding. Space separates; borders rarely do.
5. **Leave a fingerprint.** Specific content, odd real numbers, one hand-drawn detail. That is what makes it look authored.

## Routing

| Need | Load |
| :--- | :--- |
| Understand a vague request | [read-the-brief](./skills/read-the-brief/SKILL.md) |
| Default look | [quiet-future](./skills/quiet-future/SKILL.md) |
| Look by product type | [design-recipes](./skills/design-recipes/SKILL.md) |
| Layout and component patterns with code | [craft-patterns](./skills/craft-patterns/SKILL.md) |
| Avoid the generated look | [anti-ai-slop](./skills/anti-ai-slop/SKILL.md) |
| Product judgement | [apple-principles](./skills/apple-principles/SKILL.md) |
| Surfaces, type, colour, motion, layout | [craft-surfaces](./skills/craft-surfaces/SKILL.md), [craft-typography](./skills/craft-typography/SKILL.md), [craft-color](./skills/craft-color/SKILL.md), [craft-motion](./skills/craft-motion/SKILL.md), [craft-layout](./skills/craft-layout/SKILL.md) |
| 3D, glass, shape morphing | [craft-spatial-3d](./skills/craft-spatial-3d/SKILL.md) |
| Accessibility and UI copy | [craft-accessibility-writing](./skills/craft-accessibility-writing/SKILL.md) |
| Review, stress-test, variants, explain | [design-review](./skills/design-review/SKILL.md), [stress-test](./skills/stress-test/SKILL.md), [design-variants](./skills/design-variants/SKILL.md), [explain-craft](./skills/explain-craft/SKILL.md) |
| Working code to copy from | [examples/](./examples/) |
| Where the patterns came from | [references/reference-analysis.md](./references/reference-analysis.md) |

## Audit

```bash
python3 scripts/audit_design_craft.py <path> --strict
```

## Done means

- [ ] Someone new can say what the screen is for in three seconds.
- [ ] One focal element, one accent object, one human detail.
- [ ] Controls `44px`, visible focus, `prefers-reduced-motion` respected.
- [ ] Content is specific and plausible; no placeholder names or round numbers.
- [ ] Auditor passes with `--strict`.

**Rights.** Never reproduce another product's layout, imagery, copy or branding. Use references for principles only, and write original content.
