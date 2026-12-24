<div align="center">

# UI Design Skill

**Design taste for AI agents.**
For Claude Code, Cursor, Codex and any agent that reads `SKILL.md`.

[Live site](https://programmistpotato.github.io/ui-design-skill/) ·
[Before and after](https://programmistpotato.github.io/ui-design-skill/examples/compare.html) ·
[Ten directions](https://programmistpotato.github.io/ui-design-skill/examples/directions.html) ·
[Docs](https://programmistpotato.github.io/ui-design-skill/docs.html) ·
[skills.sh](https://skills.sh/programmistpotato/ui-design-skill)

```bash
npx skills add programmistpotato/ui-design-skill
```

<img src="./assets/readme/homepage.webp" alt="UI Design Skill with an interactive fan of ten visual directions, a copyable installation command and a gallery of working examples." width="900">

</div>

## Before and after

Same prompt, same agent. The left side is what the agent built on its own; the right side is the same brief with this skill installed. Open any pair live in the [comparison](https://programmistpotato.github.io/ui-design-skill/examples/compare.html) and drag the divider.

**Maren Audio Field–01.** The player can strike a plate, adjust six controls and hear the result. A WebGL2 membrane sits on a rendered instrument, with a matching still for each plate.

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
- **It checks its own work.** Before the agent says "done" it opens the page, reads every line, clicks through the buttons and resizes it from 320 to 1920px, then fixes what it finds: unreadable text, overflow, crooked cards, dead buttons, menus that will not close. [Self-check](#self-check)
- **Polish rules and a critique pass.** Two-weight headlines, one job per card, one accent per view; then the agent scores its page on ten points and raises the two weakest. [Polish](./skills/craft-polish/SKILL.md)
- **Dribbble references, done properly.** Share shots or let the agent find them; it writes a spec sheet from each and combines the strongest traits without copying. [Reference research](./skills/reference-research/SKILL.md)
- **Real 3D & raw WebGL2 shaders when they earn their place.** three.js with React Three Fiber ([3D on the web](./skills/craft-3d-web/SKILL.md) · [starter](./templates/react-three-starter/)) and zero-dependency GLSL ES 3.00 shaders for a resonating plate, layered aurora and instanced sculptures ([WebGL2 craft](./skills/craft-webgl/SKILL.md) · [shader recipes](./references/webgl-shaders.md)).
- **Modern platform first.** View transitions, scroll-driven animation, container queries, `@starting-style`, anchor positioning and OKLCH colour, with fallbacks. [Modern web](./references/modern-web.md)
- **Works with your stack.** Tokens for [Tailwind v4](./tokens/tailwind.css), [shadcn/ui](./tokens/shadcn.css) and [W3C design tokens](./tokens/directions.json).
- **Working states, not mockups.** Empty, loading, error and recovery states, keyboard and touch, narrow screens and reduced motion are checked on the real page.

<img src="./assets/readme/directions.webp" alt="The direction gallery: small product shots, one per visual direction, from Soft Bento to Quiet Future." width="900">

## Examples

| Demo | Direction | Try it |
| :--- | :--- | :--- |
| [Solvang Observatory](https://programmistpotato.github.io/ui-design-skill/examples/aurora-observatory.html) | Landscape · WebGL2 | Pan over the fjord, change the simulated aurora and pick a time for a night pass |
| [Maren Audio — Field-01](https://programmistpotato.github.io/ui-design-skill/examples/maren-audio.html) | Instrument · WebGL2 | Play a plate, drag a knob, compare four sounds and open the spec deck ([compare](https://programmistpotato.github.io/ui-design-skill/examples/compare.html?ex=8)) |
| [Kestrel Systems](https://programmistpotato.github.io/ui-design-skill/examples/editorial-webgl.html) | Portfolio · WebGL2 | Change projects with the arrow keys, rotate the sculptures and read each project study |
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

**Claude Code plugin** (skills, slash commands, a design critic agent and a reminder to check changed screens):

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

Built and tested in Claude Code. Works in Cursor, Codex and other agents that load Agent Skills. The self-check needs Node 18+ and Chrome, Chromium or Edge.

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

```text
Check this page for UI mistakes and fix them: http://localhost:5173/pricing
```

It understands briefs in other languages too: «сделай красиво, как на Dribbble» maps to the same decisions.

## Commands and tools

| In Claude Code | What it does |
| :--- | :--- |
| `/ui-design:build <brief>` | Picks a direction, starts from the UI kit, builds, checks its own work, fixes and scores it |
| `/ui-design:check <url>` | Finds the UI mistakes on a page and fixes them until none are left |
| `/ui-design:critique <url>` | Measures the rendered page, scores it on ten anchored points, fixes every FAIL and the two weakest points, then measures again |
| `/ui-design:directions <product>` | Proposes three directions and can render each one |
| `design-critic` agent | An outside, read-only review that measures the page before scoring it |
| Reminder hook | When a screen was changed with the skill and not checked, asks for the self-check before the turn ends. `UI_DESIGN_SELF_CHECK=off` turns it off |

| Script | What it does |
| :--- | :--- |
| `scripts/new_page.py` | A finished starting page or React `App.tsx` in any direction and layout |
| `scripts/audit_page.mjs` | The self-check: opens the page, looks at it, uses it, and names every mistake with a fix |
| `scripts/screenshot.sh` | Desktop and phone screenshots with the Chrome you already have |
| `scripts/export_tokens.py` | Directions as design tokens, Tailwind v4 theme and shadcn/ui variables |
| `scripts/audit_design_craft.py` | Static check of source files, for SwiftUI and machines without Chrome |

## How it works

| Step | What the agent decides |
| :--- | :--- |
| Read the brief | Who the user is, the job, the hardest decision on the screen |
| Choose the look | A named direction from the domain and mood, varied from the last project |
| Set the hierarchy | What leads, what supports it, how it reflows on a phone |
| Build | React + TypeScript + Vite by default, the project's own stack when there is one |
| Polish and check | Screenshot test, then the self-check until no mistake is left |

Start with [SKILL.md](./SKILL.md). Every guide is also readable on the [docs site](https://programmistpotato.github.io/ui-design-skill/docs.html).

## Self-check

```bash
node scripts/audit_page.mjs http://localhost:5173/ shots --strict                          # exit code 1 while a FAIL is left
node scripts/audit_page.mjs http://localhost:5173/ shots --baseline shots/audit.json       # after fixing: what got better, what got worse
```

The agent runs this after every build or visual change, looks at the pictures, fixes the causes and runs it again. You can run it yourself on any page or HTML file. It uses the Chrome you already have:

- **Reads it.** Contrast of every line against what is really behind it: layers, gradients, and photos, video or WebGL pixel by pixel. Clipped, covered, overlapping and tiny text, broken words, missing glyphs, placeholders, "undefined", English leftovers in a translated page.
- **Measures it.** Sections that almost line up, uneven gaps, cards of different heights, buttons that sit crooked, labels off the middle of their button, text against the edge, too many corner radii or accents.
- **Resizes it.** Ten widths from 320 to 1920px and a phone held sideways: sideways scroll, cut content, wrapped labels, navigation that disappears, bars that cover the last line.
- **Uses it.** Hover, Tab and click on every kind of control: dead buttons, script errors, labels that vanish on hover, menus that are cut off or ignore Escape, focus nobody can see, forms that say nothing.
- **Changes its preferences.** Dark theme and reduced motion.
- **Spots the template.** Purple gradients, gradient text, emoji icons, rows of identical cards, hype words.

Every finding comes with its place, its cause in the [error guide](./references/ui-errors.md) and a fix, such as the nearest shade that passes. The pictures show the whole page with the findings boxed and numbered. Clicking happens on local addresses only, and requests that could change data are blocked meanwhile.

The checker has its own test: more than a hundred pages with one planted mistake each, next to the same page done right (`node --test tests/audit.test.mjs`). The UI kit passes the check without a FAIL in all ten directions, and so does every example with the skill. `node --test tests/palettes.test.mjs` makes sure that no palette in the guides teaches unreadable text.

The [critique guide](./references/critique.md) turns the measurements into caps on a ten-point design score, so a page cannot be called finished while its text is unreadable or its buttons do nothing. `python3 scripts/audit_design_craft.py src/ --strict` adds a static look at HTML, CSS, JSX, TSX, Vue, Svelte and Swift files.

## Credits

Example content, palettes and code are original and fictional. Dribbble shots that informed the directions are linked with credit in the [reference study](./references/reference-analysis.md).
