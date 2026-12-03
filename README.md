# Apple Design Skill

An agent skill that designs interfaces the way Apple thinks about them (clarity, restraint, precision) and makes them look authored, not generated.

Ask an agent for "a clean dashboard" and you usually get the same page: a purple gradient, three identical cards, "Supercharge your workflow". This skill reads what you meant, picks a direction, locks it in five lines, then builds with tested patterns and specific content. Its default look, **Quiet Future**, is simple, light, minimal and quietly futuristic: a cool light canvas, one electric accent, medium-weight tight type, large soft radii, and one hand-drawn detail.

**[Live site and examples →](https://programmistpotato.github.io/Apple-Design-Skill/)**

## Install

```bash
npx skills add programmistpotato/Apple-Design-Skill
```

Or clone it into your agent's skills directory:

```bash
git clone https://github.com/programmistpotato/Apple-Design-Skill.git .agents/skills/apple-design
```

## How it works

1. **Read the brief.** [`read-the-brief`](./skills/read-the-brief/SKILL.md) turns words like "simple", "futuristic", "like Apple" or "make it not look like AI" into concrete decisions, and states assumptions instead of asking.
2. **Pick a direction.** [`quiet-future`](./skills/quiet-future/SKILL.md) by default, or a row from [`design-recipes`](./skills/design-recipes/SKILL.md) for a specific product type.
3. **Write a design lock.** Five lines before any markup. See [SKILL.md](./SKILL.md).
4. **Compose with patterns.** [`craft-patterns`](./skills/craft-patterns/SKILL.md) holds twelve patterns with code.
5. **Check and audit.** [`anti-ai-slop`](./skills/anti-ai-slop/SKILL.md) lists the tells of generated UI and what authored UI does instead; [`scripts/audit_design_craft.py`](./scripts/audit_design_craft.py) checks code without spending model tokens.

## Examples: same prompt, with and without

**[Open the comparison →](https://programmistpotato.github.io/Apple-Design-Skill/examples/compare.html)** Drag the slider between what an agent writes on its own and what it writes with this skill. Same prompt, same text, same numbers; only the design differs.

| Prompt | Without skill | With skill |
| :--- | :--- | :--- |
| Personal finance dashboard | [audit 0/100](./examples/without-skill/finance-dashboard.html) | [audit 100/100](./examples/finance-dashboard.html) |
| Plant care app, three screens | [audit 36/100](./examples/without-skill/plant-care-mobile.html) | [audit 100/100](./examples/plant-care-mobile.html) |
| Interview transcript player | [audit 0/100](./examples/without-skill/interview-transcript.html) | [audit 100/100](./examples/interview-transcript.html) |

What changed and why: [examples/README.md](./examples/README.md).

## Skills

**Domain skills**

| Skill | Covers |
| :--- | :--- |
| [read-the-brief](./skills/read-the-brief/SKILL.md) | Turns vague words into concrete design decisions |
| [quiet-future](./skills/quiet-future/SKILL.md) | The default direction: tokens, type, surfaces, motion, checklist |
| [anti-ai-slop](./skills/anti-ai-slop/SKILL.md) | Generated-UI tells and the authored alternatives |
| [apple-principles](./skills/apple-principles/SKILL.md) | Apple's eight principles, translated to web, mobile and desktop |
| [craft-surfaces](./skills/craft-surfaces/SKILL.md) | Concentric radii, hairlines, layered shadows, blur only on floating chrome |
| [craft-typography](./skills/craft-typography/SKILL.md) | Pairing, tracking, measure, `tabular-nums`, wrapping |
| [craft-color](./skills/craft-color/SKILL.md) | Neutral canvas, one accent, soft ink, dark mode, contrast |
| [craft-motion](./skills/craft-motion/SKILL.md) | Springs, one focal beat, scale floors, reduced motion |
| [craft-layout](./skills/craft-layout/SKILL.md) | Rhythm, spacing scale, hit targets, layout shift |
| [design-recipes](./skills/design-recipes/SKILL.md) | Starting points by product type: palette, type, signature, patterns |
| [craft-patterns](./skills/craft-patterns/SKILL.md) | Twelve UI patterns with code |
| [craft-spatial-3d](./skills/craft-spatial-3d/SKILL.md) | Layered glass, shape morphing, 3D stages, instrument controls |
| [craft-accessibility-writing](./skills/craft-accessibility-writing/SKILL.md) | Six blocking WCAG 2.2 checks and plain, verb-led UI copy |

**Procedures**

| Skill | Output |
| :--- | :--- |
| [design-review](./skills/design-review/SKILL.md) | Summary, blocking issues, improvements, craft notes, exact fixes |
| [stress-test](./skills/stress-test/SKILL.md) | Twelve checks: narrow widths, zoom, long copy, RTL, empty and huge lists |
| [design-variants](./skills/design-variants/SKILL.md) | Two or three structurally different directions, not colour swaps |
| [explain-craft](./skills/explain-craft/SKILL.md) | Why an interface reads as considered or generated, in measurable terms |

Background reading: [reference-analysis.md](./references/reference-analysis.md) (evidence for the patterns) and [award-patterns-and-directions.md](./references/award-patterns-and-directions.md), loaded only on request.

## Auditor

```bash
python3 scripts/audit_design_craft.py src/            # human-readable
python3 scripts/audit_design_craft.py src/ --json     # machine-readable
python3 scripts/audit_design_craft.py src/ --strict   # non-zero exit on FAIL
```

Supports `.html`, `.css`, `.jsx`, `.tsx`, `.vue`, `.svelte` and `.swift`. No dependencies. It catches missing `:focus-visible`, `scale(0)`, linear easing, `backdrop-filter` misuse, pure-black text, emoji used as icons and a missing `prefers-reduced-motion`. It cannot judge hierarchy or taste; that is what the review skills are for.

## Rights

Principles only. Nothing here reproduces Apple's visual identity or any third-party product's layout, imagery, copy or branding. All example content is fictional and original. References are credited in [reference-analysis.md](./references/reference-analysis.md) and used for general principles only.
