---
name: craft-polish
description: >-
  The concrete details that make a screen look like a polished Dribbble shot
  instead of a wireframe: type scale, card anatomy, big numbers, icon
  containers, pills, charts, imagery with overlapping chips, depth, hero and
  dashboard compositions, and a final screenshot test. Use on every new
  screen after choosing a direction, and when a result looks plain, flat,
  unfinished or "не красиво".
---

# Craft: Polish

Polish is a set of small, repeatable decisions. Apply all of them; a screen that skips three looks unfinished.

## 1. Type that carries the design

| Role | Size | Weight | Tracking |
| :--- | :--- | :--- | :--- |
| Hero headline | `48–96px` (`clamp`) | `600`, continuation in `400` grey | `-0.035em` to `-0.045em` |
| Big number | `40–88px` | `500–600`, tabular | `-0.04em`; unit at `0.35×` size in `--ink-3` |
| Section title | `28–40px` | `600` | `-0.025em` |
| Card title | `15–17px` | `600` | `-0.01em` |
| Body | `15–17px` | `400`, `--ink-2` | `0` |
| Meta and labels | `12–13px` | `500`, `--ink-3`, sentence case | `0` |

- **Mixed-weight headlines:** the key phrase in `600` ink, the rest in `400` grey, on two lines. This one move makes a hero look designed.
- **Three greys only:** `--ink`, `--ink-2`, `--ink-3`. Labels are sentence case; uppercase mono micro-labels are a generated tell.
- **Display voices** (pick one per product): clean grotesque in two weights (default); huge condensed bold uppercase (Oswald, Big Shoulders) for posters, sport, events and giant numbers; rounded (Rubik, Manrope 800) for friendly and kids products. Decimals and cents always in `--ink-3`.

## 2. Card anatomy

```text
┌──────────────────────────────────────┐  radius 24–32, padding 24–28 (20 on mobile)
│ Card title          meta    (↗)      │  header row; circle action 36–40px top right
│                                      │
│ 38 min        −6 min ●               │  ONE hero element: number, chart, photo, list
│ ▁▂▃▂▃▂▅▃▂▃█                          │
│ Updated 09:41                        │  footer: meta or one action
└──────────────────────────────────────┘
```

- One job per card. Card sizes differ (bento): one large, the rest small.
- White cards on a tinted canvas need no border; if needed, `1px` at 6% ink. Shadows at most `0 8px 24px rgba(0,0,0,.05)`.
- Concentric radii: inner radius = outer radius − padding.

## 3. Components that look finished

| Element | Spec |
| :--- | :--- |
| Primary button | Pill, `48–56px`, filled accent or black; label + white circle with `↗` inside, the circle rotates `45°` on hover |
| Secondary | Tonal pill (canvas colour) or white pill with rim |
| Icon button | Circle `40–48px`, white with rim or black; icon `20px`, `1.75px` stroke |
| Tabs | Segmented: pills inside one rounded track; active = white (on grey) or black (on white) |
| Chips and deltas | Pill `24–28px`: `+3.7% vs Oct` in green on mint, `−6 min` likewise; status pill = dot + word |
| Icon tile | Icon centred in a `44–56px` circle or squircle in a tint of the card; one icon set, never emoji |
| Avatars | `32–40px` circles overlapping by `25%`, `2px` ring in the surface colour, `+4` bubble |
| Charts | Rounded bars or a smooth line, no grid lines, muted bars with **one** accent bar or dot for now, value label as a black pill |
| Progress | Discrete capsules, a thick ring with the number inside, or a tick-bar meter (40–60 thin vertical ticks shading into the accent) |
| Dock | Floating dark pill at the bottom of mobile screens, round icons, active item a white circle |
| People | Photo avatars in circles with a `3px` coloured ring; floating around a score or stacked in a row |
| Tonal hero card | One-hue gradient, dark to light (ember, violet or ocean), holding the big number; one per screen |
| Inputs | `48px` tall pill or `16px` radius on the canvas colour, icon inside, no heavy borders |

## 4. Depth and imagery

- **Real imagery:** photography, a 3D render, a live 3D model, or a custom illustration set (flat shapes in the palette, one style across the product). No stock clip-art, no doodles or sparkles, no icons standing in for a product.
- **Overlap one thing:** a chip on a photo's corner, a phone crossing a card's edge, a floating card over a 3D subject. One overlap per view creates depth.
- **Frame the app:** for dashboards and app shots, place the UI inside a rounded frame on the canvas.

## 5. Compositions

| Hero | Layout |
| :--- | :--- |
| H1 Split | Headline + actions left (5/12), large image or 3D card right (7/12) with 2–3 anchored chips |
| H2 Bento | Headline card + 1 big visual card + 2 small stat cards in one grid |
| H3 Mosaic | Greeting row, then tiles of different sizes and colours (apps) |
| H4 Stage | Centred huge headline, product on a full-width stage below |
| H5 Block | Full colour block with headline, object breaking out of its bottom edge |
| H6 Sky | Huge condition or place word left, glass stack right, strip of items below |

Dashboards: **D1** icon rail + header + KPI row + big chart + list; **D2** one dark hero card + bento around it; **D3** map or 3D left, detail panel right; **D4** POS: category rail left, grid of item photos with price, order ticket right with totals and one big pay button; **D5** floor plan: tables as shapes coloured by status (free, seated, bill), side panel for the selected table. Mobile: **M1** tonal hero card on top half + light sheet with a 2×2 grid; **M2** huge score + people avatars + tick-bar meter; **M3** onboarding with a 3D render and a two-weight headline; all with a floating dock.

## 6. Motion (default: smooth)

- **Arrive:** cards settle once (`opacity` + `8px` rise, `400–600ms`, `cubic-bezier(.32,.72,0,1)`, staggered `60ms`).
- **Data:** key numbers count up once (`800–1200ms`, ease-out, tabular digits); bars and lines grow from the baseline; rings fill.
- **Navigate:** the active tab pill slides to its new place; screens and detail views transition with the View Transitions API or a shared-element move (`300–450ms`); sheets slide up with a slight overshoot-free ease.
- **Respond:** hover darkens or lifts `2px`; press scales to `0.97`; the arrow in a button rotates `45°`.
- Never bounce, wobble or loop. With `prefers-reduced-motion`, show final states instantly.

## 6b. Present the work

Show finished screens the way designers do: inside devices on a scene. Two or three phones tilted `−8°…12°` on a background in the palette’s hue, an iPad on a stand for dashboards and POS, or a laptop for sites. Use real HTML screens inside CSS frames, not screenshots of screenshots. Recipes: [device mockups](../../references/device-mockups.md).

## 7. Screenshot test (do it on the rendered page)

1. **Squint.** One focal point appears first. If two compete, shrink one.
2. **Count accents.** One accent object per view.
3. **Edges align.** Card edges, text baselines and chart left edges share lines.
4. **Numbers are big.** Key values are at least `40px` with a small grey unit.
5. **Nothing is empty or fake.** Real names, prices, times; no lorem, no `$99`, no emoji.
6. **Rhythm.** Gaps inside cards < between cards < between sections.
7. **Side by side.** Compare with the user's reference or the [direction gallery](../../examples/directions.html). If ours looks flatter, add the missing piece: bigger type contrast, an overlap, real imagery, a tinted tile.

## 8. Critique, then a second pass

Measure first: `node scripts/audit_page.mjs <url> shots` renders the page at desktop and phone sizes and checks contrast against what is really behind each line of text, focus visibility, tap targets, overflow, text that spills out of cards, the type scale, accent count, template tells, motion hygiene and console errors. It writes screenshots with every finding numbered.

Then look at the screenshots and score the page from 1 to 5 on each line, as a picky senior designer would:

| Focus | Hierarchy | Type | Colour | Space | Imagery and depth | Detail | States | Motion | Distinct |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| One thing leads | Reading order is obvious | Two weights, big contrast in size | One accent, calm rest | Rhythm, alignment | Real image or 3D, one overlap | Deltas, units, icons, avatars | Empty, error, disabled look designed | Smooth, purposeful | Would not be mistaken for the last project |

Use the anchors and caps in [critique](../../references/critique.md): a contrast FAIL caps Colour at 3, a template tell caps Distinct at 3, and so on. Fix every FAIL, then the two lowest scores, and run the audit again with `--baseline shots/audit.json` to see before and after. The work is done when there is no FAIL, no score is below 4, and the total is at least 40 of 50. Start from the [UI kit](../../templates/ui-kit/README.md) and the [compositions](../../references/compositions.md) so the first pass already starts high; the kit passes the audit in all ten directions.
