# Apple Design Principles & Anti-Slop Suite (`apple-design`)

An **AI-native, token-efficient, anti-AI-slop** design engineering skill suite — synthesizing **Apple's 8 design principles & Liquid Glass**, **Google Material 3 Expressive** (shape morphing, spring physics, floating toolbars), **Anthropic / OpenAI / DeepSeek / Higgsfield–Seedance** skill engineering, and abstract craft patterns from tactile consumer apps, **CSS Design Awards**, and **Dribbble**.

**Apply the principles — never clone Apple's skin or any third-party design 1:1.** Every visual example, 3D studio render, and interactive demo in this repository is a **100% original, copyright-safe product invention** built by cross-pollinating abstract craft ideas into brand-new domains and palettes.

---

## Why This Skill Uses Fewer Tokens & Produces Better UI

* **3-Tier Progressive Disclosure (Anthropic / OpenAI):** Tiny `~40-token` YAML triggers -> ultra-lean `<= 85-line` skills (`~300–550` tokens each) -> Tier-3 [award-patterns-and-directions.md](./references/award-patterns-and-directions.md) (`0` tokens loaded until requested).
* **Telegraphic `Ban -> Replace` Rules (OpenAI / DeepSeek):** Zero conversational filler; crisp tables and XML `<design-lock>` delimiters let reasoning models spend tokens on spatial and typographic decisions rather than reading prose.
* **Global Art-Direction Lock First (Higgsfield / Seedance + Anthropic):** Forces a mandatory 5-line `<design-lock>` (Direction, Type Pair, 5-token Palette, Section Rhythm, 1 Signature Motion/3D Beat) *before* writing code.
* **Zero-Token CLI Offloading:** `scripts/audit_design_craft.py` runs deterministic checks (focus rings, ink halation, `scale(0)`/`linear` motion, `backdrop-filter`, purple AI gradients, buzzword copy, `animate-pulse`) locally before spending LLM review tokens.

---

## Original Before & After Visual Showcase (100% Custom 2026 Concepts & Raytraced 3D)

Every showcase below invents an original domain and pairs custom physically raytraced 3D renders (`assets/3d/`) with cross-pollinated spatial, optical glass, and M3E craft principles:

### 1. Spatial 3D Studio, Analog Hardware Dials & Caliper HUD (*AeroSynth Lab*)
![Spatial 3D Audio Studio Before and After](./assets/before-after/01-spatial-studio-3d-before-after.png)
Replaces cramped legacy gray tool sliders with a dark dot-matrix blueprint stage (`#0B0E14`), a custom raytraced anodized acoustic resonator + glowing coral phase ring, 4-layer smoked optical glass panels housing analog rotary dials, `45°` diagonal-hatched harmonic headroom bars, and a precision hardware-caliper timeline scrubber.

### 2. Category-Breaking Chromatic 3D Customizer & M3E Shape Morphing (*BotaLab*)
![Tactile 3D Scent Customizer Before and After](./assets/before-after/02-tactile-customizer-3d-before-after.png)
Breaks predictable beige e-commerce clichés with an electric ultramarine (`#2945F5`) 3D studio stage housing a custom raytraced crystal flacon & mirror-chrome orb cap, M3E shape-morphing concentration toggles (`14px` squircle <-> `9999px` pill), tactile floating ingredient modifier cards, a dashed formula batch ticket, and binary action squircles.

### 3. Polarized Microgrid Bento, 3D Ceramic Core & Binary Squircles (*HeliosGrid*)
![Polarized Home Microgrid OS Before and After](./assets/before-after/03-polarized-energy-bento-before-after.png)
Transforms dense utility tables into a polarized porcelain workspace paired with an obsidian 3D solid-state ceramic battery bay, a single-zone vivid emerald focal card with stark binary black/white squircle actions (`Sell Grid` vs `Store Home`), `45°` hatched solar capture forecast bars, and compact `2×2` appliance squircles.

### 4. Editorial AI Canvas, Typography State Machine & Inline Actions (*Cadence*)
![Editorial AI Canvas Before and After](./assets/before-after/04-editorial-ai-canvas-before-after.png)
Eliminates noisy chat-bubble AI sidebars by cradling a pure white `#FFFFFF` editorial reading sheet inside a soft atmospheric mist frame, using typographic contrast as state (muted past text -> crisp bold commitments), injecting contextual AI pills (`Verify Spec`) directly inline, and anchoring playback with a dark hardware-caliper audio scrubber.

### 5. Anti-AI-Slop, Daylight Spatial 3D & Friendly CAD Gizmos (*Kinetik Lab*)
![Daylight Spatial 3D Before and After](./assets/before-after/05-daylight-spatial-3d-before-after.png)
Replaces classic purple-to-pink SaaS hero slop and identical emoji cards with a seamless `#EEF1F6` studio 3D brushed-titanium & refractive-quartz sculpture, open-stage split grotesque type, friendly CAD dimension callouts (`Ø 118 MM`) + wireframe orientation cube (`FRONT`), and frosted daylight specular glass.

---

## Original Live Interactive 2026 HTML Demos (Offline-Ready, `100/100` Strict Audit)

Open any self-contained interactive demo directly in your browser (zero build step, zero external CDNs):

| Demo | What You Can Test Live | Open Locally |
| :--- | :--- | :--- |
| [spatial-audio-studio.html](./examples/spatial-audio-studio.html) | **AeroSynth Lab:** Clickable analog rotary Cutoff/Resonance dials reshaping `45°` hatched harmonic bars, interactive drag/click hardware-caliper audio scrubber + playback, `±5deg` 3D tilt + specular sheen, `Reduce Transparency` toggle | `open examples/spatial-audio-studio.html` |
| [tactile-scent-customizer.html](./examples/tactile-scent-customizer.html) | **BotaLab:** Electric ultramarine 3D crystal flacon with pointer tilt, M3E shape-morphing concentration toggles (`Mist / Parfum / Extrait`), interactive `+`/`-` botanical note cards updating blend bars, live batch code & pricing | `open examples/tactile-scent-customizer.html` |
| [energy-bento-editorial-ai.html](./examples/energy-bento-editorial-ai.html) | **HeliosGrid & Cadence Dual Playground:** Polarized microgrid OS with binary `Sell Grid` / `Store Home` squircles + hoverable hatched solar bars, **plus** switchable Editorial AI Canvas with clickable focus lines, inline `Verify Spec` pills, and caliper scrubber | `open examples/energy-bento-editorial-ai.html` |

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
| [craft-spatial-3d](./skills/craft-spatial-3d/SKILL.md) | 4-layer optical glass, M3E shape morphing, 3D blueprint studios, rotary/caliper HUDs, tactile customizers, editorial AI canvases |
| [craft-surfaces](./skills/craft-surfaces/SKILL.md) | Concentric radii, hairline light (`#EAECF0`) & matte obsidian (`#0C0E12`), optical nudges, chrome-only blur |
| [craft-typography](./skills/craft-typography/SKILL.md) | Editorial serif x tight sans, mono telemetry (`⌘K`), `-0.025em` tracking, `tabular-nums`, `55-72ch` |
| [craft-color](./skills/craft-color/SKILL.md) | Neutral/parchment/obsidian canvas + `90/10` single accent, soft light ink, luminance Dark Mode, WCAG |
| [craft-motion](./skills/craft-motion/SKILL.md) | Spring physics, single-beat discipline, instant `0ms` keys, `scale(0.95+)` floor, GPU-only props, Reduce Motion |
| [craft-layout](./skills/craft-layout/SKILL.md) | Break 3-card monotony, `4/8px` proximity, `44px`/`32px` hitboxes, floating toolbars, CLS safety |
| [craft-accessibility-writing](./skills/craft-accessibility-writing/SKILL.md) | 6 blocking WCAG 2.2 checks (`:focus-visible`, keyboard, `200%` zoom) + calm verb UX copy |

### Verb Skills (User-Invoked Procedures) & Tier-3 Reference

| Skill / Reference | What It Runs |
| :--- | :--- |
| [design-review](./skills/design-review/SKILL.md) | Multi-lens audit (AI-Slop + 8 Principles + 6 Craft Lenses) -> Summary, Blocking, Improvements, Craft, Fixes |
| [stress-test](./skills/stress-test/SKILL.md) | Adversarial 12-vector fracture test (`320px`, `2560px`, `200%` zoom, `3x` copy, RTL, empty/`1,000+` items, keyboard) |
| [design-variants](./skills/design-variants/SKILL.md) | Generates 2–3 structurally distinct original explorations from the 10 aesthetic poles (never color swaps) |
| [explain-craft](./skills/explain-craft/SKILL.md) | Reverse-engineers why an interface feels human/award-caliber vs. AI-generated in measurable metrics |
| [award-patterns-and-directions.md](./references/award-patterns-and-directions.md) | Tier-3 on-demand synthesis of Apple, Google M3E, tactile customizers, CSSDA & Dribbble principles + 10 original directions |

---

## CLI Craft & Anti-Slop Auditor

Run zero-dependency static checks on `.html`, `.css`, `.jsx`, `.tsx`, `.vue`, `.svelte`, or `.swift` files:

```bash
python3 scripts/audit_design_craft.py examples/ --strict
python3 scripts/audit_design_craft.py src/ --json
```
