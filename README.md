# Apple Design Skill

An agent skill that applies Apple's design principles to your own product, without copying Apple's look.

Left unconstrained, a coding agent produces the same page every time: a purple gradient, three identical cards, an `Inter` headline at default tracking, "Supercharge your workflow". This skill makes the agent commit to an art direction before it writes markup, then gives it short, specific rules for surfaces, type, colour, motion, layout and accessibility.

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

1. **Pick a recipe.** [`design-recipes`](./skills/design-recipes/SKILL.md) maps a product type (finance, health, AI assistant, logistics, education…) to a palette, type approach and signature element.
2. **Write a design lock.** Five lines before any markup: direction, type pair, five colour tokens, section rhythm, one signature motion. See [SKILL.md](./SKILL.md).
3. **Compose with patterns.** [`craft-patterns`](./skills/craft-patterns/SKILL.md) holds twelve patterns with code: shell-in-shell, tonal cards, dimmed decimals, segmented meters, floating dock and more.
4. **Audit.** [`scripts/audit_design_craft.py`](./scripts/audit_design_craft.py) checks files for known problems without spending model tokens.

The patterns and palettes come from a study of 17 current product designs: [references/reference-analysis.md](./references/reference-analysis.md).

## Examples

Three complete, interactive designs in [`examples/`](./examples/). Plain HTML, no build step. Each starts with its design lock and lists the patterns it uses.

| Example | What it shows |
| :--- | :--- |
| [Finance dashboard](./examples/finance-dashboard.html) | Shell-in-shell, hero gradient that dissolves into the canvas, dimmed cents, delta pills, hatched forecast bars with tooltips |
| [Plant care mobile app](./examples/plant-care-mobile.html) | Three screens: tonal cards, segmented meters, mixed-weight headlines, a floating dock that expands only the active tab |
| [Meeting transcript](./examples/meeting-transcript.html) | Typographic state (past text recedes, current line is full ink), inline AI pill, floating transport pill with a waveform scrubber |

```bash
open examples/finance-dashboard.html
python3 scripts/audit_design_craft.py examples --strict
```

## Skills

**Domain skills**

| Skill | Covers |
| :--- | :--- |
| [anti-ai-slop](./skills/anti-ai-slop/SKILL.md) | The design lock and twelve generated-UI tells, each with a replacement |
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

## Scope

Principles only. Nothing here reproduces Apple's visual identity or any third-party product.
