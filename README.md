# Apple Design Skill

**Interfaces that look designed, not generated.**

An agent skill for Claude Code, Cursor, Codex and any agent that reads skills. It turns vague requests ("make it clean", "futuristic", "like Apple") into concrete design decisions, builds with Apple's principles of clarity and restraint, and leaves the fingerprints of a person instead of a template.

[**Live site**](https://programmistpotato.github.io/Apple-Design-Skill/) · [**Before / after slider**](https://programmistpotato.github.io/Apple-Design-Skill/examples/compare.html) · [**Docs**](https://programmistpotato.github.io/Apple-Design-Skill/docs.html)

---

## Why

Ask an agent for "a clean dashboard" and you usually get the same page: a purple gradient, three identical cards, emoji icons, "Supercharge your workflow". Models drift to the average of what they have seen. This skill gives them a direction and rules to check against before they write any markup.

Its default look, **Quiet Future**, is simple, light, minimal and quietly futuristic: a cool light canvas, one electric accent used once, medium-weight tight type, large soft radii and one hand-drawn detail.

## Same prompt, with and without

Each prompt was answered twice with **identical content**: same text, names and numbers. Only the design differs. [Drag the slider →](https://programmistpotato.github.io/Apple-Design-Skill/examples/compare.html)

| Prompt | Without the skill | With the skill |
| :--- | :--- | :--- |
| Personal finance dashboard | [audit 0/100](./examples/without-skill/finance-dashboard.html) | [audit 100/100](./examples/finance-dashboard.html) |
| Plant care app, three screens | [audit 36/100](./examples/without-skill/plant-care-mobile.html) | [audit 100/100](./examples/plant-care-mobile.html) |
| Interview transcript player | [audit 0/100](./examples/without-skill/interview-transcript.html) | [audit 100/100](./examples/interview-transcript.html) |
| Coffee ordering app | [audit 28/100](./examples/without-skill/coffee-order-mobile.html) | [audit 100/100](./examples/coffee-order-mobile.html) |
| Landing page for a clinic product | [audit 8/100](./examples/without-skill/landing-page.html) | [audit 100/100](./examples/landing-page.html) |

What changed in each, and why: [examples/README.md](./examples/README.md).

## Install

```bash
npx skills add programmistpotato/Apple-Design-Skill
```

Or clone it into your agent's skills folder:

```bash
git clone https://github.com/programmistpotato/Apple-Design-Skill.git .agents/skills/apple-design
```

## Use

You don't need to name the skill; it loads when the task is about UI. Ask the way you would ask a designer:

```text
Build a booking page for my yoga studio. Simple, calm, a bit futuristic.
```

```text
Сделай дашборд для кофейни, чтобы было понятно и не выглядело как ИИ.
```

```text
Review src/pages/Pricing.tsx with the apple-design skill and fix the blocking issues.
```

```text
Stress-test this dashboard at 320px and 200% zoom.
```

What you get back:

1. **A stated direction.** One line saying what it chose and what it assumed.
2. **A design lock.** Five lines fixing direction, type, palette, rhythm and signature, written before any code.
3. **Working code.** Accessible, responsive, with reduced-motion support and real, specific content.
4. **A passing audit.** The static checker runs before you see it.

## How it works

| Step | Skill | What happens |
| :--- | :--- | :--- |
| 1. Read the brief | [read-the-brief](./skills/read-the-brief/SKILL.md) | "Simple" becomes one primary action and three text sizes; "futuristic" becomes tight tracking, mono labels and one luminous accent |
| 2. Pick a direction | [quiet-future](./skills/quiet-future/SKILL.md), [design-recipes](./skills/design-recipes/SKILL.md) | Default look, or a starting point for the product type |
| 3. Lock it | [SKILL.md](./SKILL.md) | Five-line `<design-lock>` before markup |
| 4. Compose | [craft-patterns](./skills/craft-patterns/SKILL.md) | Four to six of twelve proven patterns, with code |
| 5. Check | [anti-ai-slop](./skills/anti-ai-slop/SKILL.md), [apple-principles](./skills/apple-principles/SKILL.md) | Generated-UI tells, three quick tests, then the auditor |

### Five rules that decide most outcomes

1. **One thing first.** One focal element per screen.
2. **One accent, once.** One filled accent object per view.
3. **Medium weight, tight tracking.** Display at `500` and `-0.045em`.
4. **Nest, don't box.** Shell, canvas, card; each radius smaller by the padding.
5. **Leave a fingerprint.** Specific content, odd real numbers, one hand-drawn detail.

## Skills

Seventeen small skills, one job each. Read them all on the [docs page](https://programmistpotato.github.io/Apple-Design-Skill/docs.html).

**Start here**

| Skill | Covers |
| :--- | :--- |
| [read-the-brief](./skills/read-the-brief/SKILL.md) | Vague words → concrete, checkable decisions |
| [quiet-future](./skills/quiet-future/SKILL.md) | The default direction: tokens, type, surfaces, motion, checklist |
| [design-recipes](./skills/design-recipes/SKILL.md) | Starting points by product type |
| [craft-patterns](./skills/craft-patterns/SKILL.md) | Twelve UI patterns with code |
| [anti-ai-slop](./skills/anti-ai-slop/SKILL.md) | Generated-UI tells and the authored alternatives |

**Principles and craft**

| Skill | Covers |
| :--- | :--- |
| [apple-principles](./skills/apple-principles/SKILL.md) | Hierarchy, harmony, consistency; eight principles with do and don't; three quick tests |
| [craft-surfaces](./skills/craft-surfaces/SKILL.md) | Concentric radii, hairlines, shadows, blur only on floating chrome |
| [craft-typography](./skills/craft-typography/SKILL.md) | Pairing, tracking, measure, tabular figures |
| [craft-color](./skills/craft-color/SKILL.md) | Building a palette in five steps, contrast, dark mode |
| [craft-motion](./skills/craft-motion/SKILL.md) | Timings, springs, copy-paste motion recipes, reduced motion |
| [craft-layout](./skills/craft-layout/SKILL.md) | Rhythm, spacing scale, grid, hit targets |
| [craft-spatial-3d](./skills/craft-spatial-3d/SKILL.md) | Glass, shape morphing, 3D stages |
| [craft-accessibility-writing](./skills/craft-accessibility-writing/SKILL.md) | Blocking WCAG 2.2 checks and plain UI copy |

**Procedures**

| Skill | Output |
| :--- | :--- |
| [design-review](./skills/design-review/SKILL.md) | Summary, blocking issues, improvements, exact fixes |
| [stress-test](./skills/stress-test/SKILL.md) | Narrow widths, zoom, long copy, RTL, empty and huge lists |
| [design-variants](./skills/design-variants/SKILL.md) | Two or three structurally different directions |
| [explain-craft](./skills/explain-craft/SKILL.md) | Why something reads as considered or generated |

## Auditor

```bash
python3 scripts/audit_design_craft.py src/            # readable report
python3 scripts/audit_design_craft.py src/ --json     # machine-readable
python3 scripts/audit_design_craft.py src/ --strict   # non-zero exit on FAIL, for CI
```

No dependencies. Checks `.html`, `.css`, `.jsx`, `.tsx`, `.vue`, `.svelte` and `.swift` for missing focus rings, zero-scale entrances, linear easing, blur misuse, pure-black text, emoji used as icons and missing reduced-motion support. It cannot judge taste; the skills do that.

## Run the site locally

The comparison and docs pages load files over HTTP, so open them through a server:

```bash
python3 -m http.server 8000
```

Then visit `http://localhost:8000`.

## FAQ

**Does it make everything look like Apple?** No. It applies Apple's *principles*. It never adds Apple's visual identity, fonts or system chrome to your product, and it keeps your brand.

**Do I have to use the blue Quiet Future look?** No. It is the default when you give no style. Name a direction, a brand colour or a product type and it follows that instead.

**Does it work for mobile and desktop apps?** Yes. Rules cover web, iOS, Android, Flutter, React Native, Electron and Tauri.

## Rights

Principles only. Nothing here reproduces Apple's visual identity or any third-party product's layout, imagery, copy or branding. All example content is fictional and original. References are credited in [reference-analysis.md](./references/reference-analysis.md) and used for general principles only.
