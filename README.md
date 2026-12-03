# Apple Design Principles & Anti-Slop Suite (`apple-design`)

An **AI-native, token-efficient, anti-AI-slop** design engineering skill suite — synthesizing **Anthropic / OpenAI / DeepSeek / Higgsfield–Seedance** skill-authoring principles, **Apple's 8 design principles**, [`jakubkrehel/skills`](https://github.com/jakubkrehel/skills) modularity, [`dickwu/apple-design-skill`](https://github.com/dickwu/apple-design-skill) review rigor, and live 2026 craft patterns from **CSS Design Awards (Page 1)** and **Dribbble Popular** (including *Fleeto*, *Surge*, and *Crypto Swap* teardowns).

**Apply the principles, never clone Apple's visual skin.** Every skill preserves your product's own brand, typeface, and palette while breaking LLM *distributional convergence* so your UI feels intentionally crafted, spatial, and modern rather than AI-generated.

---

## Why This Skill Uses Fewer Tokens & Produces Better UI

* **3-Tier Progressive Disclosure (Anthropic / OpenAI):** Tiny `~40-token` YAML triggers -> ultra-lean `<= 85-line` skills (`~300–550` tokens each) -> Tier-3 [award-patterns-and-directions.md](./references/award-patterns-and-directions.md) (`0` tokens loaded until requested).
* **Telegraphic `Ban -> Replace` Rules (OpenAI / DeepSeek):** Zero conversational filler; crisp tables and XML `<design-lock>` delimiters let reasoning models spend tokens on spatial and typographic decisions rather than reading prose.
* **Global Art-Direction Lock First (Higgsfield / Seedance + Anthropic):** Forces a mandatory 5-line `<design-lock>` (Direction, Type Pair, 5-token Palette, Section Rhythm, 1 Signature Motion/3D Beat) *before* writing code.
* **Zero-Token CLI Offloading:** `scripts/audit_design_craft.py` runs deterministic checks (focus rings, ink halation, `scale(0)`/`linear` motion, `backdrop-filter`, purple AI gradients, buzzword copy, `animate-pulse`) locally before spending LLM review tokens.

---

## Before & After Visual Showcase (Modern 2026 3D, Optical Glass & Bento Craft)

### 1. Polarized Light/Dark + 3D Telemetry Dashboard
![Polarized 3D Telemetry Dashboard Before and After](./assets/before-after/01-polarized-3d-dashboard-before-after.png)
Replaces flat legacy SaaS tables with a frosted alabaster dispatch workspace (`#F5F7F5` + subtle chartreuse bloom), segmented semi-circular radial fleet gauge, and an inverted matte-obsidian right rail (`#0E110E`) framing a studio-lit 3D electric vehicle and acid-lime (`#B8E93E`) action triggers.

### 2. Atmospheric Smoked Optical Glass HUD & Light Contrast Break
![Atmospheric Smoked Glass HUD Before and After](./assets/before-after/02-atmospheric-glass-hud-before-after.png)
Transforms boxed tracker grids into smoked optical glass HUD panels (`blur(26px)` + `1px` specular rims) floating over a full-bleed warm motion-blurred canvas, deliberately interrupted by **one crisp daylight GPS route card (`#F5F4F2`)**, glowing ECG telemetry, and tactile 10-bottle hydration meters.

### 3. Obsidian Carbon Bento & Inverted Luminous Action Anchor
![Obsidian Carbon Bento Before and After](./assets/before-after/03-obsidian-neon-bento-before-after.png)
Replaces muddy Web3 clutter with a matte carbon (`#0B0D0C`, `1px` hairlines) asymmetric bento anchored by a single **inverted luminous mint-to-lime Exchange focal card (`#6CF5A8 -> #8BF56E`)**, `45°` diagonal-hatched capacity pill bars, glowing dual-curve Bezier telemetry, and a gradient block donut.

### 4. Refractive 3D Optics & 4-Layer Optical Glass
![Refractive 3D Optical Glass Before and After](./assets/before-after/04-refractive-3d-optical-glass-before-after.png)
Upgrades dated 2021 purple glassmorphism into a single studio-lit refractive crystal anchor flanked by 4-layer beveled optical glass (Smart Diffusion scrim `>= 4.5:1`, `blur(28px) saturate(190%)`, directional `1px` top inset specular rim, and floating pill dock).

### 5. Anti-AI-Slop & 2026 Daylight Spatial 3D
![Daylight Spatial 3D Before and After](./assets/before-after/05-tactile-daylight-spatial-before-after.png)
Eliminates distributional purple-to-pink SaaS hero slop, rocket emojis, and identical feature cards in favor of a seamless `#EEF1F6` studio 3D brushed-titanium & optical-quartz orb, open-stage split grotesque typography, frosted daylight specular chrome, and monospace telemetry.

---

## Live Interactive 2026 HTML Demos (Offline-Ready, `100/100` Strict Audit)

Open any self-contained interactive demo directly in your browser (zero build step, zero external CDNs):

| Demo | What You Can Test Live | Open Locally |
| :--- | :--- | :--- |
| [polarized-3d-dashboard.html](./examples/polarized-3d-dashboard.html) | Timeframe segmented gauge (`Today / Week / Month`), live driver search & row selection driving the inverted obsidian 3D EV rail, `Reduce Transparency` toggle | `open examples/polarized-3d-dashboard.html` |
| [atmospheric-glass-hud.html](./examples/atmospheric-glass-hud.html) | Smoked glass telemetry views (`Overview / Training / Sleep / Recovery`), clickable 10-bottle hydration counter, interactive light-mode GPS route break card, `Reduce Transparency` toggle | `open examples/atmospheric-glass-hud.html` |
| [obsidian-bento-3d-optics.html](./examples/obsidian-bento-3d-optics.html) | Dual-mode playground: interactive `TON <-> ETH` luminous swap card + `45°` hatched bar inspection + Bezier scrub, **plus** 3D Optical Refraction Stage (Dark Prism / Daylight Titanium switch + `±6deg` pointer tilt + specular sheen) | `open examples/obsidian-bento-3d-optics.html` |

---

## Installation

```bash
# Skills CLI (Claude Code, Cursor, Codex, Antigravity, etc.)
npx skills add educationhome/Apple-Design-Skill

# Or clone directly
git clone https://github.com/educationhome/Apple-Design-Skill.git .agents/skills/apple-design
```

---

## Modular Skills Architecture (9 Domain + 4 Verb = 13 Skills, <= 85 Lines Each)

### Domain Skills (Background Engineering Standards)

| Skill | Scope |
| :--- | :--- |
| [anti-ai-slop](./skills/anti-ai-slop/SKILL.md) | Mandatory 5-line `<design-lock>`, 12 AI-slop `Kill -> Replace` rules, breaking distributional convergence |
| [apple-principles](./skills/apple-principles/SKILL.md) | **8 Apple Principles** (`Purpose` -> `Delight`) + cross-platform translation |
| [craft-spatial-3d](./skills/craft-spatial-3d/SKILL.md) | 4-layer optical glass, polarized light/dark rails, smoked atmospheric HUDs, single 3D hero, `45°` hatched viz, `±6deg` tilt |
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
| [stress-test](./skills/stress-test/SKILL.md) | Adversarial 12-vector fracture test (`320px`, `2560px`, `200%` zoom, `3x` copy, RTL, empty/`1,000+` items, keyboard) |
| [design-variants](./skills/design-variants/SKILL.md) | Generates 2–3 structurally distinct explorations from the 9 aesthetic poles (never color swaps) |
| [explain-craft](./skills/explain-craft/SKILL.md) | Reverse-engineers why an interface feels human/award-caliber vs. AI-generated in measurable metrics |
| [award-patterns-and-directions.md](./references/award-patterns-and-directions.md) | Tier-3 on-demand teardown of CSSDA Page 1, Dribbble Popular (*Fleeto*, *Surge*, *Crypto Swap*), and 9 Aesthetic Direction tokens |

---

## CLI Craft & Anti-Slop Auditor

Run zero-dependency static checks on `.html`, `.css`, `.jsx`, `.tsx`, `.vue`, `.svelte`, or `.swift` files:

```bash
python3 scripts/audit_design_craft.py examples/ --strict
python3 scripts/audit_design_craft.py src/ --json
```
