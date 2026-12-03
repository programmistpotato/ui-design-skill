# Apple Design Principles & Anti-Slop Suite (`apple-design`)

An **AI-native, token-efficient, anti-AI-slop** design engineering skill suite — synthesizing **Anthropic / OpenAI / DeepSeek / Higgsfield–Seedance** skill-authoring principles, **Apple's 8 design principles**, [`jakubkrehel/skills`](https://github.com/jakubkrehel/skills) modularity, [`dickwu/apple-design-skill`](https://github.com/dickwu/apple-design-skill) review rigor, and live craft patterns from **CSS Design Awards (Page 1)** and **Dribbble Popular**.

**Apply the principles, never clone Apple's visual skin.** Every skill preserves your product's own brand, typeface, and palette while breaking LLM *distributional convergence* so your UI never looks AI-generated.

---

## Why This Skill Uses Fewer Tokens & Produces Better UI

* **3-Tier Progressive Disclosure (Anthropic / OpenAI):** Tiny `~40-token` YAML triggers -> ultra-lean `<= 85-line` skills (`~300–550` tokens each) -> Tier-3 [award-patterns-and-directions.md](./references/award-patterns-and-directions.md) (`0` tokens loaded until requested).
* **Telegraphic `Ban -> Replace` Rules (OpenAI / DeepSeek):** Zero conversational filler; crisp tables and XML `<design-lock>` delimiters let reasoning models spend tokens on layout decisions rather than reading prose.
* **Global Art-Direction Lock First (Higgsfield / Seedance + Anthropic):** Forces a mandatory 5-line `<design-lock>` (Direction, Type Pair, 5-token Palette, Section Rhythm, 1 Signature Motion Beat) *before* writing code.
* **Zero-Token CLI Offloading:** `scripts/audit_design_craft.py` runs deterministic checks (focus rings, ink halation, `scale(0)`/`linear` motion, `backdrop-filter`, purple AI gradients, buzzword copy, `animate-pulse`) locally before spending LLM review tokens.

---

## Before & After Visual Examples

### 1. Breaking AI Distributional Convergence (CSSDA + Dribbble Editorial Craft)
![Anti-AI-Slop Editorial Before and After](./assets/before-after/05-anti-ai-slop-editorial-before-after.png)
Replaces purple-to-pink SaaS gradients, buzzwords (*"Supercharge Your Workflow!!"*), and 3 identical `rounded-xl` cards with warm parchment (`#F4EFE6`), editorial serif + live monospace telemetry (`NYC · 09:41 · 18 MS`), and an asymmetric `7:5` hairline layout.

### 2. Surfaces, Concentric Geometry & Optical Craft
![Surfaces and Geometry Before and After](./assets/before-after/01-surfaces-geometry-before-after.png)
Concentric corner radii ($R_{\text{inner}} = R_{\text{outer}} - \text{padding}$), `1px` hairline rims with ambient/contact shadows, optically centered icons, and zero emoji chrome.

### 3. Typography, Tabular Numerals & Calm UX Copy
![Typography and UX Copy Before and After](./assets/before-after/02-typography-hierarchy-before-after.png)
Optical `-0.025em` display tracking on the product's own typeface, `tabular-nums` alignment, `56ch` measure, and specific verb confirmations (never `"Are you sure? Yes / No"`).

### 4. Layout, Proximity & Hit Ergonomics
![Layout and Proximity Before and After](./assets/before-after/03-layout-density-before-after.png)
Replacing boxed form clutter and competing CTAs with `4/8px` proximity grouping, `44px` minimum targets, and a single primary action.

### 5. Dark Mode Luminance & Chrome Restraint
![Dark Mode Luminance Before and After](./assets/before-after/04-dark-mode-contrast-before-after.png)
Stepping surface luminance upward (`#0B0B0E -> #16161B -> #222229`) with `1px` specular rims, dark-tuned brand accents, and translucent blur restricted strictly to floating chrome.

---

## Installation

```bash
# Skills CLI (Claude Code, Cursor, Codex, Antigravity, etc.)
npx skills add educationhome/Apple-Design-Skill

# Or clone directly
git clone https://github.com/educationhome/Apple-Design-Skill.git .agents/skills/apple-design
```

---

## Modular Skills Architecture (8 Domain + 4 Verb = 12 Skills, <= 85 Lines Each)

### Domain Skills (Background Engineering Standards)

| Skill | Scope |
| :--- | :--- |
| [anti-ai-slop](./skills/anti-ai-slop/SKILL.md) | Mandatory 5-line `<design-lock>`, 12 AI-slop `Kill -> Replace` rules, breaking distributional convergence |
| [apple-principles](./skills/apple-principles/SKILL.md) | **8 Apple Principles** (`Purpose` -> `Delight`) + cross-platform translation |
| [craft-surfaces](./skills/craft-surfaces/SKILL.md) | Concentric radii, hairline light (`#EAECF0`) & matte obsidian (`#0C0E12`), optical nudges, chrome-only blur |
| [craft-typography](./skills/craft-typography/SKILL.md) | Editorial serif x tight sans, mono telemetry (`⌘K`), `-0.025em` tracking, `tabular-nums`, `55-72ch` |
| [craft-color](./skills/craft-color/SKILL.md) | Neutral/parchment/obsidian canvas + `90/10` single accent, soft light ink, luminance Dark Mode, WCAG |
| [craft-motion](./skills/craft-motion/SKILL.md) | Seedance single-beat discipline, instant `0ms` keys, `scale(0.95+)` floor, GPU-only props, Reduce Motion |
| [craft-layout](./skills/craft-layout/SKILL.md) | Break 3-card monotony, `4/8px` proximity, `44px`/`32px` hitboxes, modality ladder, CLS safety |
| [craft-accessibility-writing](./skills/craft-accessibility-writing/SKILL.md) | 6 blocking WCAG 2.2 checks (`:focus-visible`, keyboard, `200%` zoom) + calm verb UX copy |

### Verb Skills (User-Invoked Procedures) & Tier-3 Reference

| Skill / Reference | What It Runs |
| :--- | :--- |
| [design-review](./skills/design-review/SKILL.md) | Multi-lens audit (AI-Slop + 8 Principles + 6 Craft Lenses) -> Summary, Blocking, Improvements, Craft, Fixes |
| [stress-test](./skills/stress-test/SKILL.md) | 12-vector fracture test (`320px`, `2560px`, `200%` zoom, `3x` copy, RTL, empty/`1,000+` items, keyboard) |
| [design-variants](./skills/design-variants/SKILL.md) | Generates 2–3 structurally distinct explorations from the 6 aesthetic poles (never color swaps) |
| [explain-craft](./skills/explain-craft/SKILL.md) | Reverse-engineers why an interface feels human/award-caliber vs. AI-generated in measurable metrics |
| [award-patterns-and-directions.md](./references/award-patterns-and-directions.md) | Tier-3 on-demand teardown of CSSDA Page 1, Dribbble Popular, and 6 Aesthetic Direction tokens |

---

## CLI Craft & Anti-Slop Auditor

Run zero-dependency static checks on `.html`, `.css`, `.jsx`, `.tsx`, `.vue`, `.svelte`, or `.swift` files:

```bash
python3 scripts/audit_design_craft.py src/ --strict
python3 scripts/audit_design_craft.py src/ --json
```
