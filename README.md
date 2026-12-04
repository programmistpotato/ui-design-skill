# UI Design Skill

Design, build, and review interfaces with an obvious next step, useful states, and a visual direction that suits the product. The skill works with coding agents that read Agent Skills, including Codex, Claude Code, and Cursor.

[Live site and prompt library](https://programmistpotato.github.io/ui-design-skill/) · [Before and after](https://programmistpotato.github.io/ui-design-skill/examples/compare.html) · [Documentation](https://programmistpotato.github.io/ui-design-skill/docs.html)

## Install

```bash
npx skills add programmistpotato/ui-design-skill
```

You can also clone it into your project’s skills folder:

```bash
git clone https://github.com/programmistpotato/ui-design-skill.git .agents/skills/ui-design
```

## Use

Give the agent the task, the users, and any constraints that matter. Try one of the [copyable prompts](https://programmistpotato.github.io/ui-design-skill/#prompts) on the site or adapt one here.

```text
Use the UI Design Skill to build an inventory screen for warehouse staff.
Find Dribbble references for stock filters and row actions. Link the shots
you used, explain what you adapted, and test the low-stock reorder flow.
```

```text
Build a booking page for a ceramics studio. Let visitors choose a day and an
available time, show the duration and price upfront, and handle a full day.
Check the flow at a narrow width and with a keyboard.
```

```text
Упрости онбординг приложения для заметок. Сохрани текущий сценарий регистрации
и компоненты дизайн-системы. Проверь первый шаг, длинные русские подписи
и узкий экран.
```

```text
Review the account settings at 320 CSS pixels and at 200% zoom. Test keyboard
order, visible focus, labels, and how validation errors are announced.
Suggest the smallest fixes in the current components.
```

```text
Build a product page for a wireless speaker with a 3D model in three.js and
React. The speaker turns as you scroll to show the controls and the fabric.
Keep the price and "Add to bag" readable without WebGL.
```

## What the skill does

| Step | What it decides |
| :--- | :--- |
| Read the brief | Identify the user, the job, and what the existing project already provides. |
| Research references | For new layouts and visual redesigns, find and inspect relevant Dribbble shots when browsing is available. Link each useful observation to a design decision and a check. |
| Set the hierarchy | Decide what leads, what supports it, and how the layout reflows. |
| Choose components | Reuse the project’s design system and choose native controls or compatible primitives for the interaction. |
| Verify the result | Exercise the main flow, relevant states, keyboard and touch, narrow widths, and reduced motion. |

**Ten directions, never the same look twice.** [Visual directions](./skills/visual-directions/SKILL.md) picks a complete look for each product from its domain and the brief’s mood: Soft Bento, Dark Pop, Pastel Tiles, Color Pop, Ink and Lime, Airy Glass, Product Stage, Warm Studio, Night Console or Quiet Future. It has a house taste: light bento, dark screens with colour blocks or a tonal gradient, pastel and colourful backgrounds, 3D objects with chips, photos, big numbers, smooth motion, and finished screens shown inside devices ([device mockups](./references/device-mockups.md)). When you share Dribbble shots or screenshots, it extracts a spec sheet from them first. [Polish](./skills/craft-polish/SKILL.md) then adds the details that make a screen look like a finished shot: mixed-weight headlines, big numbers with small units, one job per card, real imagery with an overlapping chip, and a screenshot test. See all ten in the [direction gallery](./examples/directions.html); tokens are in the [direction library](./references/direction-library.md).

The [reference research guide](./skills/reference-research/SKILL.md) shows how the agent finds shots, inspects previews, and uses the [reference study](./references/reference-analysis.md) when working offline. See [implementation and stacks](./references/implementation.md) for framework and component choices.

**React by default, 3D when it earns its place.** New projects start on React + TypeScript + Vite (Next.js for routing or SEO). For product pages, configurators and immersive landing pages, [3D on the web](./skills/craft-3d-web/SKILL.md) covers three.js with React Three Fiber and drei: sourcing and compressing glTF models, HDRI lighting, physical materials, composed cameras, scroll stories, performance budgets, fallbacks, and the 3D looks that read as generated. Start from the [React three.js starter](./templates/react-three-starter/); recipes are in [three.js in React](./references/threejs-react.md).

## Examples

| Demo | Try it |
| :--- | :--- |
| [Direction gallery](./examples/directions.html) | Compare the ten visual directions as small product shots with their palettes. |
| [Orb One by Halden](./examples/orb/index.html) | A product page with a real-time 3D speaker: switch colours, watch it come apart on scroll, set the light ring and add it to the bag. |
| [Ringside, a guide to Saturn](./examples/saturn/index.html) | Turn a procedural 3D Saturn, light up each ring, meet seven moons to scale, and find your age in Saturn years. |
| [Calder Bay Hospital](./examples/hospital/index.html) | Check the sample emergency wait, find an entrance on the 3D campus, and preview an appointment. Try both [layouts](./examples/compare.html?ex=7). |
| [Southline Surf School](./examples/surf-school.html) | Choose a lesson, check a full day, and preview a booking. Try both [layouts](./examples/compare.html?ex=6). |
| [Cut Desk](./examples/review-desk.html) | Jump to a timed note, clear feedback, and approve a cut. Try both [layouts](./examples/compare.html?ex=5). |
| [Studio booking](./examples/studio-booking.html) | Choose a time, view a day without availability, and preview a reservation. |
| [Personal finance](./examples/finance-dashboard.html) | Switch the spending period and explore the chart. |
| [Plant care](./examples/plant-care-mobile.html) | Complete a task, switch views, and choose a day. |
| [Interview transcript](./examples/interview-transcript.html) | Play, seek, change speed, and use highlights. |
| [Coffee ordering](./examples/coffee-order-mobile.html) | Customize a drink and watch the price change. |
| [Clinic scheduling](./examples/landing-page.html) | Watch a cancellation fill from the waitlist. |

The [comparison](./examples/compare.html) has eight paired examples. Southline shares its photography, schedule, and booking logic across both layouts. See the [examples guide](./examples/README.md) for what each demo illustrates.

## Static audit and local preview

```bash
python3 scripts/audit_design_craft.py src/
python3 scripts/audit_design_craft.py src/ --strict
python3 -m http.server 8000
```

The optional auditor flags static patterns in HTML, CSS, JSX, TSX, Vue, Svelte, and Swift. Verify usability in a rendered view and treat the score as a static signal. Visit [localhost:8000](http://localhost:8000) to open the homepage, docs, and comparison through HTTP.

All example content is fictional and original. [Reference study](./references/reference-analysis.md)
