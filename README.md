# Apple Design Principles & Craft Suite (`apple-design`)

A composable, principles-first **AI Agent Skill Suite** modeled on the modularity of [`jakubkrehel/skills`](https://github.com/jakubkrehel/skills) and the principle-driven review rigor of [`dickwu/apple-design-skill`](https://github.com/dickwu/apple-design-skill).

**Apply Apple's 8 design principles without cloning Apple's visual skin.** Every skill preserves your product's own brand, typeface, and palette while enforcing precision design engineering across Web, Mobile, and Desktop.

---

## Before & After Visual Examples

### 1. Surfaces, Concentric Geometry & Optical Craft
![Surfaces and Geometry Before and After](./assets/before-after/01-surfaces-geometry-before-after.png)
Concentric corner radii ($R_{\text{inner}} = R_{\text{outer}} - \text{padding}$), layered `1px` hairline rims with ambient/contact shadows, optically centered icons, and zero emoji chrome.

### 2. Typography, Tabular Numerals & Calm UX Copy
![Typography and UX Copy Before and After](./assets/before-after/02-typography-hierarchy-before-after.png)
Optical `-0.025em` display tracking on the product's own typeface, `tabular-nums` alignment, `56ch` measure, and specific verb confirmations (never `"Are you sure? Yes / No"`).

### 3. Layout, Proximity & Hit Ergonomics
![Layout and Proximity Before and After](./assets/before-after/03-layout-density-before-after.png)
Replacing boxed form clutter and competing buttons with `4/8px` proximity grouping, `44px` minimum targets, and a single primary CTA.

### 4. Dark Mode Luminance & Chrome Restraint
![Dark Mode Luminance Before and After](./assets/before-after/04-dark-mode-contrast-before-after.png)
Stepping surface luminance upward (`#0B0B0E -> #16161B -> #222229`) with `1px` specular rims, dark-tuned brand accents, and translucent blur restricted strictly to floating chrome.

---

## Installation

Install the entire modular suite or cherry-pick individual skills from `skills/`:

```bash
# Skills CLI (Claude Code, Cursor, Codex, Antigravity, etc.)
npx skills add educationhome/Apple-Design-Skill

# Or clone directly into Antigravity / Claude Code / Cursor
git clone https://github.com/educationhome/Apple-Design-Skill.git .agents/skills/apple-design
```

---

## Modular Skills Architecture (7 Domain + 4 Verb)

### Domain Skills (Background Engineering Standards)

| Skill | Scope |
| :--- | :--- |
| [apple-principles](./skills/apple-principles/SKILL.md) | **8 Apple Principles** (`Purpose`, `Agency`, `Responsibility`, `Familiarity`, `Flexibility`, `Simplicity`, `Craft`, `Delight`) + cross-platform translation |
| [craft-surfaces](./skills/craft-surfaces/SKILL.md) | Concentric radii, layered shadows, hairline rims, optical centering, stroke weights, chrome-only blur |
| [craft-typography](./skills/craft-typography/SKILL.md) | Optical tracking, leading, `55-72ch` measure, `tabular-nums`, `text-wrap: balance/pretty` for **any typeface** |
| [craft-color](./skills/craft-color/SKILL.md) | Neutral canvas + `90/10` single-accent restraint, soft light ink, luminance Dark Mode, WCAG 2.2 floors |
| [craft-motion](./skills/craft-motion/SKILL.md) | Instant vs. animated split, exact durations (`120-220ms`), scale floors (`>= 0.95`), GPU-only props, Reduce Motion |
| [craft-layout](./skills/craft-layout/SKILL.md) | `4/8px` proximity groups, `44px` touch / `32px` desktop hitboxes, modality ladder, CLS & flex safety |
| [craft-accessibility-writing](./skills/craft-accessibility-writing/SKILL.md) | Blocking WCAG 2.2 floors (`:focus-visible`, keyboard, `200%` zoom) + calm UX microcopy & empty states |

### Verb Skills (User-Invoked Procedures)

| Skill | What It Runs |
| :--- | :--- |
| [design-review](./skills/design-review/SKILL.md) | Multi-lens UI/PR/screenshot audit -> Summary, Blocking Issues, Improvements, Craft Notes, Exact Code Fixes |
| [stress-test](./skills/stress-test/SKILL.md) | 12-vector fracture test (`320px`, `2560px`, `200%` zoom, `3x` copy, RTL, empty/`1,000+` items, keyboard) |
| [design-variants](./skills/design-variants/SKILL.md) | Generates 2–3 genuinely distinct architectural directions (not color swaps) with trade-off matrix |
| [explain-craft](./skills/explain-craft/SKILL.md) | Reverse-engineers why an interface feels refined or awkward in concrete engineering metrics |

---

## CLI Craft Auditor (Brand-Agnostic)

Run zero-dependency static checks on `.html`, `.css`, `.jsx`, `.tsx`, `.vue`, `.svelte`, or `.swift` files:

```bash
# Strict CI gate
python3 scripts/audit_design_craft.py src/ --strict

# Machine-readable JSON output
python3 scripts/audit_design_craft.py src/ --json
```

---

## Example Prompts

* *"Use `design-review` to audit this checkout flow against Apple's 8 principles and craft floors, without changing our brand colors or font."*
* *"Run `stress-test` on our data table and modal drawer across 320px, 200% zoom, RTL, and keyboard-only navigation."*
* *"Use `design-variants` to propose 3 distinct architectural layouts for our analytics workspace."*
* *"Apply `craft-surfaces` and `craft-motion` to refine the card geometry, shadows, and popover transitions."*
