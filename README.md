<div align="center">

# UI Design Skill

**The agent skill that makes AI-built interfaces look designed, not generated.**
For Claude Code, Cursor, Codex and any agent that reads `SKILL.md`.

[Live site](https://programmistpotato.github.io/ui-design-skill/) ·
[Before and after](https://programmistpotato.github.io/ui-design-skill/examples/compare.html) ·
[Ten directions](https://programmistpotato.github.io/ui-design-skill/examples/directions.html) ·
[Docs](https://programmistpotato.github.io/ui-design-skill/docs.html) ·
[skills.sh](https://skills.sh/programmistpotato/ui-design-skill)

```bash
npx skills add programmistpotato/ui-design-skill
```

<img src="./assets/readme/homepage.webp" alt="The UI Design Skill homepage: a headline reading Interfaces that look designed, not generated, above a MacBook and three iPhones showing examples built with the skill." width="900">

</div>

## Before and after

Same prompt, same agent. The left side is what the agent built on its own; the right side is the same brief with this skill installed. Open any pair live in the [comparison](https://programmistpotato.github.io/ui-design-skill/examples/compare.html) and drag the divider.

**Hardware synth monograph with WebGL2**: a dark obsidian editorial rail beside a live GLSL ES 3.00 Chladni ferrofluid resonator (`audit 100/100`), instead of a purple buzzword template and a flat CSS orb (`audit 0/100`).

![Maren Audio Field-01 without and with the skill](./assets/readme/compare-maren-audio.webp)

**Hospital website with 3D**: the emergency wait comes first and a 3D campus shows the right entrance, instead of a gradient hero and a spinning DNA helix.

![Calder Bay Hospital without and with the skill](./assets/readme/compare-hospital.webp)

**Surf school landing page**: the sea at dusk with the headline reflected in live water, instead of a purple gradient and a framed photo.

![Southline Surf School without and with the skill](./assets/readme/compare-surf-school.webp)

**Film review workspace**: footage, a filmstrip timeline with note pins and an approval that unlocks only when notes are resolved.

![Cut Desk without and with the skill](./assets/readme/compare-review-desk.webp)

<details>
<summary><b>Five more pairs</b>: finance dashboard, coffee app, clinic landing page, plant care, transcript player</summary>

![Personal finance dashboard without and with the skill](./assets/readme/compare-finance-dashboard.webp)
![Coffee ordering app without and with the skill](./assets/readme/compare-coffee.webp)
![Clinic scheduling landing page without and with the skill](./assets/readme/compare-landing-page.webp)
![Plant care app without and with the skill](./assets/readme/compare-plant-care.webp)
![Interview transcript player without and with the skill](./assets/readme/compare-transcript.webp)

</details>

## What makes it different

Most design prompts give an agent one safe look, so every result comes out the same: grey cards, a blue button, a gradient hero. This skill replaces that default with decisions.

- **Ten visual directions, picked per product.** Soft Bento for a clinic, Dark Pop for a bank, Product Stage for a launch, Color Pop for a night market, and six more. The agent rotates accents, compositions and fonts so the next project looks like itself. [How it chooses](./skills/visual-directions/SKILL.md)
- **A house taste.** Light bento cards, dark screens with one tonal gradient, big numbers with small units, real photos or 3D with anchored chips, smooth motion. [Direction library](./references/direction-library.md)
- **A UI kit for all ten directions.** Finished buttons, cards, bento grids, charts, chips and inputs on CSS tokens; one attribute switches the whole look. [Kit](./templates/ui-kit/README.md) · [live demo](https://programmistpotato.github.io/ui-design-skill/templates/ui-kit/) · [compositions](./references/compositions.md)
- **Polish rules, a screenshot test and a critique pass.** Two-weight headlines, one job per card, one accent per view; then the agent scores its own page on ten points and fixes the two weakest before showing it. [Polish](./skills/craft-polish/SKILL.md)
- **Dribbble references, done properly.** Share shots or let the agent find them; it writes a spec sheet from each and combines the strongest traits without copying. [Reference research](./skills/reference-research/SKILL.md)
- **Real 3D & raw WebGL2 shaders when they earn their place.** three.js with React Three Fiber ([3D on the web](./skills/craft-3d-web/SKILL.md) · [starter](./templates/react-three-starter/)) and zero-dependency GLSL ES 3.00 shaders for ferrofluid, volumetric aurora and thin-film optics ([WebGL2 craft](./skills/craft-webgl/SKILL.md) · [shader recipes](./references/webgl-shaders.md)).
- **Modern platform first.** View transitions, scroll-driven animation, container queries, `@starting-style`, anchor positioning and OKLCH colour, with fallbacks. [Modern web](./references/modern-web.md)
- **Works with your stack.** Tokens for [Tailwind v4](./tokens/tailwind.css), [shadcn/ui](./tokens/shadcn.css) and [W3C design tokens](./tokens/directions.json).
- **Working states, not mockups.** Empty, loading, error and recovery states, keyboard and touch, narrow screens and reduced motion are checked on the real page.

<img src="./assets/readme/directions.webp" alt="The direction gallery: small product shots, one per visual direction, from Soft Bento to Quiet Future." width="900">

## Examples

| Demo | Direction | Try it |
| :--- | :--- | :--- |
| [Solvang Observatory](https://programmistpotato.github.io/ui-design-skill/examples/aurora-observatory.html) | Sub-Arctic · WebGL2 | Drag the sky, scrub solar Kp to reshape volumetric aurora & fjord reflections, book a glass dome |
| [Maren Audio — Field-01](https://programmistpotato.github.io/ui-design-skill/examples/maren-audio.html) | Editorial · WebGL2 | Switch harmonic plates on the live GLSL Chladni resonator, expand specs, open the deck ([compare](https://programmistpotato.github.io/ui-design-skill/examples/compare.html?ex=8)) |
| [Kestrel Systems](https://programmistpotato.github.io/ui-design-skill/examples/editorial-webgl.html) | Editorial · WebGL2 | Disturb the ferrofluid heightfield, press `Space`, expand the archive, launch the press deck |
| [Orb One by Halden](https://programmistpotato.github.io/ui-design-skill/examples/orb/) | Product Stage · 3D | Switch colours, watch the speaker come apart, add it to the bag |
| [Ringside, a guide to Saturn](https://programmistpotato.github.io/ui-design-skill/examples/saturn/) | Dark Pop · 3D | Turn Saturn, light up each ring, find your age in Saturn years |
| [Calder Bay Hospital](https://programmistpotato.github.io/ui-design-skill/examples/hospital/) | Soft Bento · 3D | See the emergency wait, find an entrance, book a clinic |
| [Southline Surf School](https://programmistpotato.github.io/ui-design-skill/examples/surf-school.html) | Photographic · WebGL | Find a lesson, check a full day, preview a booking |
| [Cut Desk](https://programmistpotato.github.io/ui-design-skill/examples/review-desk.html) | Screening-room dark | Jump to a timed note, resolve feedback, approve a cut |
| [Personal finance](https://programmistpotato.github.io/ui-design-skill/examples/finance-dashboard.html) | Dashboard | Switch the period and explore the chart |
| [Coffee ordering](https://programmistpotato.github.io/ui-design-skill/examples/coffee-order-mobile.html) | Mobile app | Customise a drink and watch the price |
| [Plant care](https://programmistpotato.github.io/ui-design-skill/examples/plant-care-mobile.html) | Mobile app | Complete a task and switch views |
| [Interview transcript](https://programmistpotato.github.io/ui-design-skill/examples/interview-transcript.html) | Quiet Future | Play, seek and use highlights |
| [Studio booking](https://programmistpotato.github.io/ui-design-skill/examples/studio-booking.html) | Booking | Pick a time and handle a full day |
| [Clinic scheduling](https://programmistpotato.github.io/ui-design-skill/examples/landing-page.html) | Landing page | Watch a cancellation fill from the waitlist |

Every prompt is on the [site](https://programmistpotato.github.io/ui-design-skill/#prompts), ready to copy. All content is fictional. Notes on each demo are in the [examples guide](./examples/README.md).

## Install

**Claude Code plugin** (skills, slash commands and a design critic agent):

```text
/plugin marketplace add programmistpotato/ui-design-skill
/plugin install ui-design@ui-design-skill
```

On Claude Code 2.1.275 or later, in one step: `/plugin install ui-design --marketplace programmistpotato/ui-design-skill`

**Any agent that reads Agent Skills** (Claude Code, Cursor, Codex and others):

```bash
npx skills add programmistpotato/ui-design-skill
```

Or clone it into your project's skills folder:

```bash
git clone https://github.com/programmistpotato/ui-design-skill.git .agents/skills/ui-design
```

Built and tested in Claude Code. Works in Cursor, Codex and other agents that load Agent Skills.

## Use

Describe the user, the job and one constraint. Links to Dribbble shots help.

```text
Build a product page for a wireless speaker with a 3D model. Let people switch
colours, show what is inside as it comes apart on scroll, and end with a buy
card. Make it premium and very smooth.
```

```text
Make a website for a hospital. Emergency care and the current wait come first,
then departments and appointments. Make it beautiful, like Dribbble.
```

```text
It looks the same as last time. Pick a different direction and redo the hero.
```

```text
Review this dashboard at 390 px and 200% zoom. Check keyboard order, focus,
empty and error states, and suggest the smallest fixes.
```

It understands briefs in other languages too: «сделай красиво, как на Dribbble» maps to the same decisions.

## Commands and tools

| In Claude Code | What it does |
| :--- | :--- |
| `/ui-design:build <brief>` | Picks a direction, starts from the UI kit, builds, screenshots, critiques and fixes |
| `/ui-design:critique <url>` | Measures the rendered page, scores it on ten anchored points, fixes every FAIL and the two weakest points, then measures again |
| `/ui-design:directions <product>` | Proposes three directions and can render each one |
| `design-critic` agent | An outside, read-only review that measures the page before scoring it |

| Script | What it does |
| :--- | :--- |
| `scripts/new_page.py` | A finished starting page or React `App.tsx` in any direction and layout |
| `scripts/audit_page.mjs` | Rendered audit: contrast, focus, targets, overflow, type scale, template tells; a scored report and annotated screenshots |
| `scripts/screenshot.sh` | Desktop and phone screenshots with the Chrome you already have |
| `scripts/export_tokens.py` | Directions as design tokens, Tailwind v4 theme and shadcn/ui variables |
| `scripts/audit_design_craft.py` | Static check for template patterns |

## How it works

| Step | What the agent decides |
| :--- | :--- |
| Read the brief | Who the user is, the job, the hardest decision on the screen |
| Choose the look | A named direction from the domain and mood, varied from the last project |
| Set the hierarchy | What leads, what supports it, how it reflows on a phone |
| Build | React + TypeScript + Vite by default, the project's own stack when there is one |
| Polish and verify | Screenshot test, working states, keyboard, touch, narrow screens, reduced motion |

Start with [SKILL.md](./SKILL.md). Every guide is also readable on the [docs site](https://programmistpotato.github.io/ui-design-skill/docs.html).

## Measured critique

```bash
node scripts/audit_page.mjs http://localhost:5173/ shots
node scripts/audit_page.mjs http://localhost:5173/ shots --baseline shots/audit.json   # after fixing
```

The audit opens the page in the Chrome you already have, at 1440 and at a 390px phone width, and scrolls through it so reveals fire. Then it measures:

- **Contrast** of every line of text against what is really painted behind it: stacked layers, overlays, and gradients sampled under the text.
- **Interaction:** keyboard focus on every Tab stop, tap target sizes and accessible names.
- **Layout:** sideways scroll, and text that runs out of its card, is clipped or overlaps other text.
- **Type and colour:** the type scale, lead-to-body ratio and line length, plus how many accent colours compete.
- **Template tells:** purple gradients, gradient text, emoji icons, rows of identical cards and hype words.
- **Motion and errors:** endless loops, motion without `prefers-reduced-motion`, console errors, failed requests and layout shift.

It writes a scored report and screenshots with every finding numbered on the page. The [critique guide](./references/critique.md) turns the measurements into caps on a ten-point design score, so a page cannot be called finished while it fails AA contrast or hides keyboard focus. The UI kit passes the audit in all ten directions. Node 22+ and Chrome, Chromium or Edge; nothing is downloaded.

`python3 scripts/audit_design_craft.py src/ --strict` adds a static check of the source for template patterns in HTML, CSS, JSX, TSX, Vue, Svelte and Swift.

## Credits

Example content, palettes and code are original and fictional. Dribbble shots that informed the directions are linked with credit in the [reference study](./references/reference-analysis.md).
