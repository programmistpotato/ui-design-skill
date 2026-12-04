---
name: visual-directions
description: >-
  Choose a modern, Dribbble-quality visual direction for a new screen, site or
  app, and keep results from looking the same every time. Ten directions
  (Soft Bento, Dark Pop, Pastel Tiles, Color Pop, Ink and Lime, Airy Glass,
  Product Stage, Warm Studio, Night Console, Quiet Future) with tokens,
  components, composition and the skill's house taste. Use before designing anything new, when the user says the
  design looks boring, generic, samey or "not beautiful", or shares Dribbble
  links or screenshots.
---

# Visual Directions

A direction is a complete look: palette, type, radii, components, composition and one signature. Choosing one deliberately is what makes a result look designed. Reusing the same one for everything is what makes results look generated.

Full specs: [direction library](../../references/direction-library.md). Visual comparison: [direction gallery](../../examples/directions.html).

## House taste

This skill has a taste, set by its owner. Use it whenever the brief leaves style open:

- **First choices:** Soft Bento, Dark Pop, Pastel Tiles, Color Pop, Ink and Lime. Use the others when the domain clearly asks for them (a launch page, a hotel, a dev tool, a reading tool).
- **Looks:** light bento on grey, dark screens with colour blocks or one tonal gradient, colourful or pastel backgrounds. Not plain white with thin lines everywhere.
- **Visuals:** a 3D object with anchored chips, photos of people and places, big numbers with charts, or a custom illustration set. Never an empty hero.
- **Type:** a clean grotesque in two weights by default; huge condensed bold for posters, sport and events; rounded for friendly products. No serif accents.
- **Density:** medium. Enough real data to feel like a working product, never a wall of tables.
- **Motion:** smooth. Numbers count up once, charts grow, tabs slide, screens transition (see [polish](../craft-polish/SKILL.md) §6).
- **Presentation:** show finished screens inside devices on a scene ([device mockups](../../references/device-mockups.md)).
- **Benchmarks:** mobile banking with an ember gradient card, a big balance and a 3D onboarding render; team analytics with a huge score, a tick-bar meter and people in coloured rings; Drinkit’s confident medium type, huge radii and pills.

## 1. Choose in this order

1. **The user's references win.** If they shared Dribbble shots, screenshots or a site, extract a spec sheet first (section 3) and build from it. Match its level of polish, not its pixels.
2. **An existing product keeps its brand.** Use its tokens and components; borrow only composition and polish.
3. **Otherwise pick from the domain**, then let mood words decide between the two candidates:

| Domain | First choice | Second choice |
| :--- | :--- | :--- |
| Healthcare, clinics, B2B dashboards, admin | Soft Bento | Dark Pop (colour blocks) |
| Tasks, habits, education, team apps | Pastel Tiles | Soft Bento |
| Banking, budgeting, fitness, sport, energy | Dark Pop | Ink and Lime |
| Team analytics, HR, performance, creator tools | Dark Pop | Pastel Tiles |
| POS, restaurant till, retail checkout | Soft Bento (light, warm accent) | Warm Studio |
| Weather, travel, wellness, smart home, AI assistant | Airy Glass | Soft Bento |
| Product or app launch, devices, hardware | Product Stage | Color Pop |
| Food, hotels, real estate, interiors, beauty | Warm Studio | Product Stage |
| Developer tools, analytics, audio, security | Night Console | Dark Pop |
| Kids, events, delivery, campaigns, games | Color Pop | Pastel Tiles |
| Reading, writing, transcripts, dense settings | Quiet Future | Soft Bento |

| Mood word | Leans to |
| :--- | :--- |
| calm, clean, trustworthy, медицина, B2B | Soft Bento, Quiet Future |
| friendly, fun, cute, ярко, весело | Pastel Tiles, Color Pop |
| bold, sporty, energetic, дерзко | Dark Pop, Ink and Lime, Color Pop |
| dark, vivid, тёмное и яркое | Dark Pop |
| light, airy, dreamy, воздушно, стекло | Airy Glass |
| premium, like Apple, как у Apple | Product Stage, Soft Bento |
| cosy, warm, natural, уютно | Warm Studio |
| technical, pro, dark, тёмная тема | Night Console |

## 2. Keep it from looking the same

- **Rotate.** If this project or conversation already produced a design in a direction, use the other candidate for a new, unrelated product unless the user asked for consistency.
- **Vary three knobs inside a direction:** the accent (each direction lists options), the hero composition ([craft-polish](../craft-polish/SKILL.md) H1–H6), and the font option.
- **Never default** to `#2B50FF` blue, grey canvas, uppercase mono micro-labels and a hand-drawn squiggle. That combination is this suite's old default and now reads as a template.
- **When the user dislikes a result,** switch direction or composition. Do not just nudge colours.

## 3. Extract a spec sheet from references

For each reference, write one line per row before coding:

```text
Canvas and frame   — colour, is the app inside a rounded frame?
Cards              — colour, radius, padding, border or shadow, how many sizes
Accent             — hue, and the ONE place it is used
Type               — family feel (geometric / grotesk / rounded), weights, headline size, mixed weights?
Numbers            — size, unit treatment, delta pills
Imagery            — photo, 3D, illustration; how chips or cards overlap it
Controls           — pill buttons, circle icon buttons, segmented tabs, inputs
Composition        — grid (bento, split, centred), where the eye lands first
```

Then combine the strongest traits of 2–3 references with original content, colours and names. Never copy a shot 1:1.

## 4. Write it into the lock

```text
Direction — Pastel Tiles, accent black, tiles lavender + lime + peach, Manrope
Hero      — H3 tile mosaic: greeting, oversized 7/12 progress tile, task list card
Signature — capsule progress bar that fills as tasks are checked
```

Then build with [craft-polish](../craft-polish/SKILL.md) and check against the reference or the gallery side by side.
