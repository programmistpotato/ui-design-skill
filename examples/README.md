# Examples

## Interactive WebGL2 pages

All three examples open directly from disk. Each uses the same [rendering lifecycle](./shader-stage.js) and its own composition, graphics and controls. The [WebGL skill](../skills/craft-webgl/SKILL.md) explains how to pick an approach.

### [Solvang Observatory](./aurora-observatory.html)

Drag the panorama or use the arrow buttons. Adjust Kp to see the light fold above the mountains and reflect in the water. Choose a viewing window, preview the sold-out midnight slot and switch to 01:30 to finish a simulated booking. The sample forecast and seat counts are local.

### [Maren Audio Field–01](./maren-audio.html)

Press **Play sound** or strike the circular plate. Keys 1–4 change the plate. Drag a rotary control horizontally or focus it and use the arrow keys. Double-click to reset a knob. Space toggles playback when the page itself has focus. Compare the [two versions](./compare.html?ex=8).

The enclosure is an original Blender render. The [Blender source](./maren-audio-src/instrument.py) generates `field.webp` and prints the screen coordinates used to align the live controls. The circular WebGL surface is aligned with its top face. The four modes share a parameter table with the Web Audio synthesizer. Playback starts only on request.

### [Kestrel Systems](./editorial-webgl.html)

Use the left and right arrows to switch projects. Drag the sculpture or press the rotation button. Space pauses motion. Open a project to read its study, use the arrow keys to navigate slides and press Escape to return. The index and studio notes follow the three featured works.

### Checks

Append `?gl=2d` or `?gl=off` to any of these pages to test the canvas and CSS stills. The stills are captures of the same scenes. The pages need no build step. The optional smoke test needs Python Playwright and Chrome. Run these commands from the repository root.

```sh
python3 scripts/test_webgl.py
node scripts/audit_page.mjs examples/maren-audio.html shots/maren --strict
```

## Orb One by Halden

Open [the product page](./orb/index.html). Built from one prompt in the [Product Stage](../references/direction-library.md) direction:

> Build a product page for Orb One, a fictional 360° wireless speaker by Halden. Show the product in high-quality 3D from the first screen, let people switch between four fabric colours, explain what is inside as the speaker comes apart on scroll, show the key specs and finish with a buy card with quantity, delivery date and price. Make it feel premium and very smooth, and check narrow screens, keyboard use and reduced motion.

1. Switch the fabric to **Graphite** or **Clay**. The speaker and the stage behind it change together.
2. Scroll into **Inside**. The sphere comes apart part by part and the list follows.
3. In **Light**, set the ring to **Beat**, then add two speakers to the bag.

The speaker is modelled in code: a knitted fabric with sheen, an aluminium top, a light ring, five tweeters, a battery and a woofer, lit by a studio environment with soft contact shadows. Halden and Orb One are fictional and the specifications are sample values. The [source](./orb-src/) uses React, TypeScript, Vite and React Three Fiber with drei: run `npm install`, `npm run typecheck` and `npm run build` there.

## Ringside, a guide to Saturn

Open [the site](./saturn/index.html). It was built from one English prompt, in the [Dark Pop](../references/direction-library.md) direction:

> Build an interactive English website about Saturn for curious visitors. Lead with a high-quality 3D planet and its rings, show the key numbers, let people explore each ring and the major moons, work out their age in Saturn years, and tell the story of the Cassini mission. Use real figures, make every section smooth, and check narrow screens, keyboard use and reduced motion.

1. Drag the sky to turn the planet. The chips stay pinned to the hexagon, the clouds and the rings.
2. Choose **Cassini Division** under the rings. The camera moves in and the gap lights up on the planet and on the scale bar.
3. Enter your birthday under **Your age** to see how many Saturn years and Saturn days you have lived.

Saturn, its cloud bands, the north polar hexagon and the rings are drawn by custom shaders with real ring radii, the rings' shadow on the clouds and the planet's shadow on the rings; nothing is downloaded. Figures are rounded from NASA fact sheets. The [source](./saturn-src/) uses React, TypeScript, Vite and React Three Fiber: run `npm install`, `npm run typecheck` and `npm run build` there to regenerate the static site.

## Calder Bay Hospital

Open [both layouts](./compare.html?ex=7), or try the [site with the skill](./hospital/index.html) and the [version without it](./without-skill/hospital.html). Both were built from the same prompt:

> Build a website for Calder Bay Hospital. Visitors must see straight away how to get emergency care and the current waiting time, find a department, book an outpatient appointment and check visiting hours. Include a high-quality interactive 3D element. Make it professional, beautiful and smooth, and check keyboard use, narrow screens and reduced motion.

1. Choose **Maternity** under the campus model. The camera glides to the building, a path connects it to the gate, and the panel names the entrance.
2. Pick **Cardiology** in the department rail and press **Book**. Select **Tue 8 Dec** at **09:10** and preview the request.
3. Compare where the sample emergency wait appears on each version. The [Soft Bento](../skills/soft-bento/SKILL.md) version gives it a prominent card and turns the 3D scene into a wayfinding tool.

The [React source](./hospital-src/) uses TypeScript, Vite, and React Three Fiber. From that directory, run `npm ci`, `npm run typecheck`, and `npm run build` to regenerate the static demo. The hospital and data are fictional. Appointment previews stay in the browser.

## Southline Surf School

Open [both layouts](./compare.html?ex=6) or try the [site with the skill](./surf-school.html) and the [template baseline](./surf-school.html?style=baseline) separately. Both versions use the same headline, photos, tide data, lesson prices, schedule, and booking preview.

1. Choose **First wave** and check **Sunday** to see a full day.
2. Switch to **Saturday**, choose **08:30**, and preview your booking.
3. Compare how each version connects its first screen to the booking task. The tailored layout opens on the sea at dusk, then answers which lesson, which time, and how to book, in that order.
4. Look for the signature. With the skill, the first screen is one effect built properly: a WebGL sea that reflects the headline and ripples under your pointer (a still 2D version without WebGL, frozen with reduced motion). The lesson cards stack as you scroll, every start time sits on the day’s tide curve, and the timetable says how far each time is from low water.

The photos were created with ImageGen. The briefs called for a rider on an Atlantic wave at blue hour and an instructor and learner walking into the same surf with their boards. [Wave](./surf-school/atlantic-wave.webp) · [Lesson](./surf-school/shore-lesson.webp)

## Cut Desk

Open the [film review comparison](./compare.html?ex=5), or try the [review workspace](./review-desk.html). Open the note at **0:11**, resolve the open notes on **V03**, then inspect the filmstrip and switch to another cut. The earlier baseline illustrates a template-heavy layout with the same project and footage. The focused version includes the full review workflow.

## Earlier comparisons

| Prompt | Without skill | With skill |
| :--- | :--- | :--- |
| Personal finance dashboard | [without-skill/finance-dashboard.html](./without-skill/finance-dashboard.html) · static check 0/100 | [finance-dashboard.html](./finance-dashboard.html) · 100/100 |
| Plant care app, three screens | [without-skill/plant-care-mobile.html](./without-skill/plant-care-mobile.html) · 36/100 | [plant-care-mobile.html](./plant-care-mobile.html) · 100/100 |
| Interview transcript player | [without-skill/interview-transcript.html](./without-skill/interview-transcript.html) · 0/100 | [interview-transcript.html](./interview-transcript.html) · 100/100 |
| Coffee ordering app | [without-skill/coffee-order-mobile.html](./without-skill/coffee-order-mobile.html) · 28/100 | [coffee-order-mobile.html](./coffee-order-mobile.html) · 100/100 |
| Landing page for a clinic product | [without-skill/landing-page.html](./without-skill/landing-page.html) · 0/100 | [landing-page.html](./landing-page.html) · 100/100 |

For synchronized iframe scrolling, open the comparison on GitHub Pages or serve the repository with `python3 -m http.server`. The Field–01 divider also works from disk.

## Additional interactive demo

Studio booking has a brief in the [homepage prompt library](../index.html#prompts). The demo uses sample data in the browser.

| Demo | Try | Design decisions |
| :--- | :--- | :--- |
| [Studio booking](./studio-booking.html) | Check Sunday’s availability, pick a Saturday slot, and confirm | Keep the price and duration visible beside the choice. Give a clear next step when a day is full. |

## The "with skill" pages

The five paired examples use the original [Quiet Future](../skills/quiet-future/SKILL.md) visual direction. Their pages use plain HTML and run without a build step. Each file opens with its `<design-lock>`. Every page with the skill, built or plain, passes the browser check with no FAIL.

```bash
open examples/finance-dashboard.html
python3 scripts/audit_design_craft.py examples/*.html --strict             # 100/100 average
node scripts/audit_page.mjs examples/finance-dashboard.html shots --strict # opens the page and uses it: no FAIL
python3 scripts/audit_design_craft.py examples/without-skill              # 10/100 average
```

| Example | Patterns | Try |
| :--- | :--- | :--- |
| [finance-dashboard.html](./finance-dashboard.html) | P3 P4 P5 P6 P9 P11 | Pay a bill and find it under Recent activity; search the activity; switch 6/12 months |
| [plant-care-mobile.html](./plant-care-mobile.html) | P2 P5 P6 P8 P10 P11 | Mark a job done and watch the headline; add a plant; open any tab in any phone; pick a day |
| [interview-transcript.html](./interview-transcript.html) | P1 P11 P12 | Press Play or Space; click a line, a highlight or the track; copy a link to the current line |
| [coffee-order-mobile.html](./coffee-order-mobile.html) | P3 P5 P8 P10 P11 | Change size and watch the price; fill the bag from the menu; order and get a pickup code |
| [landing-page.html](./landing-page.html) | P1 P4 P8 P11 | Wait a second: the cancelled 09:40 slot fills from the waitlist. **See a clinic’s day** plays it again |

## What to notice

**Finance.** The balance card is the only filled accent object on the page. Everything else is white on a cool canvas. Every amount has dimmed cents, the forecast month is hatched, and categories use a 20-step meter instead of a pie chart. The hand-drawn spark is the single human detail.

**Plant care.** One tint family per card, one accent button per screen ("Water now"). Headlines are medium weight with a single coloured word. The dock labels only the active tab.

**Interview transcript.** Weight never changes between lines; only colour does, so nothing reflows as playback moves. Highlights are tinted inside the current line only, and their marks sit on the track. The title's underline is drawn by hand.

**Coffee app.** The featured drink is the only blue surface on the menu; everything else is quiet list rows with dimmed cents. The customise screen asks one thing per row, and the order button carries the live price. The steam curl is drawn by hand.

**Landing page.** A `7/5` hero with a working product card instead of a centred headline over a gradient. Features sit in an unequal bento, not three identical cards. Two pricing tiers, not three with a glowing "Most popular". The product card shows the product doing its job once, and again when you ask.

## Using them

* Treat the design lock as a note about the product’s hierarchy and behavior. Adapt the tokens to your project.
* Keep the structure (one focal element, nesting, one accent), not the colours.
* Keep the accessibility parts: focus rings, labels on icon-only buttons, `aria-pressed` on toggles, `prefers-reduced-motion`.

All names, numbers, quotes and companies in these files are fictional and original. No layout, image or copy is taken from any reference.
