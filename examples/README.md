# Examples

## Apogee

Open the [space mission atlas](./apogee/index.html) or copy its [build prompt](../index.html#prompt-apogee). The Russian-language demo uses sample distances and times. The flight stages describe illustrative mission scenarios.

1. Choose **Марс** and open the final flight stage. Then switch to **Европа** and check that its stage returns to **Старт**.
2. Compare **Луна** and **Европа**. The table shows both routes using the same parameters.
3. Open **Как сделан этот пример** for the design notes. The dark editorial hero was informed by [Star Website](https://dribbble.com/shots/19667619-Star-Website). The destination control beside the mission information was informed by [AETHER](https://dribbble.com/shots/26037194-Space-Travel-Web-Design).

The [source](./apogee-src/) uses React, TypeScript, and Vite. Run `npm ci`, `npm run typecheck`, and `npm run build` from that directory to regenerate the static demo. The atlas illustrations were created with ImageGen.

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
| Personal finance dashboard | [without-skill/finance-dashboard.html](./without-skill/finance-dashboard.html) · audit 0/100 | [finance-dashboard.html](./finance-dashboard.html) · 100/100 |
| Plant care app, three screens | [without-skill/plant-care-mobile.html](./without-skill/plant-care-mobile.html) · 36/100 | [plant-care-mobile.html](./plant-care-mobile.html) · 100/100 |
| Interview transcript player | [without-skill/interview-transcript.html](./without-skill/interview-transcript.html) · 0/100 | [interview-transcript.html](./interview-transcript.html) · 100/100 |
| Coffee ordering app | [without-skill/coffee-order-mobile.html](./without-skill/coffee-order-mobile.html) · 28/100 | [coffee-order-mobile.html](./coffee-order-mobile.html) · 100/100 |
| Landing page for a clinic product | [without-skill/landing-page.html](./without-skill/landing-page.html) · 8/100 | [landing-page.html](./landing-page.html) · 100/100 |

The comparison iframes need a web server (GitHub Pages, or `python3 -m http.server` in the repo root); browsers block them on `file://`.

## Additional interactive demo

Studio booking has a brief in the [homepage prompt library](../index.html#prompts). The demo uses sample data in the browser.

| Demo | Try | Design decisions |
| :--- | :--- | :--- |
| [Studio booking](./studio-booking.html) | Check Sunday’s availability, pick a Saturday slot, and confirm | Keep the price and duration visible beside the choice. Give a clear next step when a day is full. |

## The "with skill" pages

The five paired examples use the original [Quiet Future](../skills/quiet-future/SKILL.md) visual direction. Their pages use plain HTML and run without a build step. Each file opens with its `<design-lock>`.

```bash
open examples/finance-dashboard.html
python3 scripts/audit_design_craft.py examples/*.html --strict             # 100/100
python3 scripts/audit_design_craft.py examples/without-skill              # 14/100 average
```

| Example | Patterns | Try |
| :--- | :--- | :--- |
| [finance-dashboard.html](./finance-dashboard.html) | P3 P4 P5 P6 P9 P11 | Switch 6/12 months; hover or tab onto a bar |
| [plant-care-mobile.html](./plant-care-mobile.html) | P2 P5 P6 P8 P10 P11 | Mark tasks done; change dock tabs; pick a day; select a bar |
| [interview-transcript.html](./interview-transcript.html) | P1 P11 P12 | Press Play or Space; click a line, a highlight or the track; change speed |
| [coffee-order-mobile.html](./coffee-order-mobile.html) | P3 P5 P8 P10 P11 | Change size and watch the price; adjust sweetness; switch milk |
| [landing-page.html](./landing-page.html) | P1 P4 P8 P11 | Wait a second: the cancelled 09:40 slot fills from the waitlist |

## What to notice

**Finance.** The balance card is the only filled accent object on the page. Everything else is white on a cool canvas. Every amount has dimmed cents, the forecast month is hatched, and categories use a 20-step meter instead of a pie chart. The hand-drawn spark is the single human detail.

**Plant care.** One tint family per card, one accent button per screen ("Water now"). Headlines are medium weight with a single coloured word. The dock labels only the active tab.

**Interview transcript.** Weight never changes between lines; only colour does, so nothing reflows as playback moves. Highlights are tinted inside the current line only, and their marks sit on the track. The title's underline is drawn by hand.

**Coffee app.** The featured drink is the only blue surface on the menu; everything else is quiet list rows with dimmed cents. The customise screen asks one thing per row, and the order button carries the live price. The steam curl is drawn by hand.

**Landing page.** A `7/5` hero with a working product card instead of a centred headline over a gradient. Features sit in an unequal bento, not three identical cards. Two pricing tiers, not three with a glowing "Most popular". The product card shows the product doing its job once.

## Using them

* Treat the design lock as a note about the product’s hierarchy and behavior. Adapt the tokens to your project.
* Keep the structure (one focal element, nesting, one accent), not the colours.
* Keep the accessibility parts: focus rings, labels on icon-only buttons, `aria-pressed` on toggles, `prefers-reduced-motion`.

All names, numbers, quotes and companies in these files are fictional and original. No layout, image or copy is taken from any reference.
