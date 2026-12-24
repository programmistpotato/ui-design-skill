# Direction Library

Ten visual directions modelled on the clearest, most polished product work on Dribbble today. Each one is a complete starting kit: tokens, type, components, composition and the details that make it look finished. Pick with [visual-directions](../skills/visual-directions/SKILL.md); see them side by side in the [direction gallery](../examples/directions.html).

The three text tones in every palette are measured: `--ink`, `--ink-2` and `--ink-3` all reach 4.5:1 on that direction’s canvas, surface, tints and tiles (`tests/palettes.test.mjs` checks it). `--ink-3` is the lightest grey text may have; paler greys are for lines, empty bars and shadows.

All palettes and names here are original. They share the qualities people mean by "modern Dribbble": light and calm, one clear focal point, big confident numbers, rounded cards, real photography or 3D, and nothing you have to decode.

Every direction uses the shared polish rules in [craft-polish](../skills/craft-polish/SKILL.md). Accent options are listed so two projects in the same direction still look different.

---

## 1. Soft Bento

**For:** healthcare, clinics, SaaS dashboards, B2B products, admin panels, patient portals.
**Feels like:** a calm, expensive product shot. White cards on grey, one cobalt object, black pills.

```css
:root {
  --canvas:#F3F4F6; --frame:#E9EBEF; --surface:#FFFFFF; --rim:rgba(10,12,16,.06);
  --ink:#0B0C0F; --ink-2:#4C505B; --ink-3:#656971;
  --accent:#1F4FFF; --accent-soft:#E6ECFF; --on-accent:#FFFFFF;   /* or #0E7C66 teal; #FF5B2E coral with --ink on it */
  --tint-1:#ECEBFB; --tint-2:#E4F2EC; --tint-3:#F2F4DA; --tint-4:#E4EEF6;
  --r-frame:36px; --r-card:28px; --r-inner:18px;
  --font:"Onest", system-ui, sans-serif;            /* or Manrope */
}
```

- **Composition:** the whole app sits in a rounded frame; inside, an unequal bento grid (one large card 2×2, smaller 1×1 cards around it).
- **Components:** pill nav in a white container; black or cobalt pill CTAs with a white circle arrow inside; circle icon rail for categories; KPI cards with a number, unit in grey and a green or red delta pill; bar chart with one cobalt bar.
- **Signature:** a 3D subject or photo in the big card with white floating chips anchored to it (`38 min wait`, `24 beds`).
- **Avoid:** more than one cobalt object per view; borders on every card; tiny text.

## 2. Pastel Tiles

**For:** productivity, tasks, habits, education, personal finance, team tools, mobile apps.
**Feels like:** friendly and ordered. Coloured tiles with black type and chunky rounded numbers.

```css
:root {
  --canvas:#F6F5F2; --surface:#FFFFFF; --ink:#141414; --ink-2:#464643; --ink-3:#5E5E5B;
  --tile-1:#DCD6FF;  /* lavender */  --tile-2:#D8F26B;  /* lime */
  --tile-3:#FFD8C2;  /* peach    */  --tile-4:#CDEBE0;  /* mint */
  --accent:#141414;                                  /* actions are black */
  --r-card:28px; --r-inner:16px;
  --font:"Manrope", system-ui, sans-serif;           /* or Rubik for a rounded, friendlier voice */
}
```

- **Composition:** greeting + date on top, then a 2-column grid of tiles in different sizes; each tile is one colour from the set, white cards for lists.
- **Components:** black pill buttons, round black icon buttons, progress as discrete capsules or a thick ring, avatar stacks with a `+3` bubble, check circles.
- **Signature:** one oversized number in a tile (`7/12 tasks`) with a ring or capsule bar.
- **Imagery:** photos of people in circles, or one custom flat illustration set in the tile colours.
- **Avoid:** more than four tile colours; coloured text on coloured tiles; stock clip-art.

## 3. Ink and Lime

**For:** fintech, banking, fitness, sports, trading-free investing, energy, mobility.
**Feels like:** confident and fast. Black hero card, lime highlight, big tabular money.

```css
:root {
  --canvas:#F1F1EC; --surface:#FFFFFF; --dark:#111312; --dark-2:#1C1F1D;
  --ink:#111312; --ink-2:#484D4A; --ink-3:#616562; --on-dark:#F4F5F1; --on-dark-2:#9CA39E;
  --accent:#D4FF3F;                                  /* or #B8F2E6 mint, #FFB443 amber */
  --accent-ink:#111312;                              /* lime always carries black text */
  --r-card:28px; --r-inner:18px;
  --font:"Inter Tight", system-ui, sans-serif;       /* or Geologica */
}
```

- **Composition:** one black card leads (balance, today's workout); white cards around it; numbers dominate.
- **Components:** lime pill for the main action on the black card; white circle icon buttons; charts in grey with the lime segment for "now"; transaction rows with round merchant logos.
- **Signature:** the balance or score at `56–88px`, cents or decimals in `--ink-3`.
- **Avoid:** lime text on white (fails contrast); more than one black card; neon glow.

## 4. Airy Glass

**For:** weather, travel, wellness, meditation, smart home, AI assistants, music.
**Feels like:** light, open air. A pale sky field with milky translucent panels.

```css
:root {
  --sky-1:#DCEBFF; --sky-2:#F3F7FF; --sky-3:#FFEFE3;  /* one soft field, never purple to pink */
  --glass:rgba(255,255,255,.62); --glass-rim:rgba(255,255,255,.85);
  --ink:#0F1B2D; --ink-2:#3E4C63; --ink-3:#525F75;
  --accent:#1F6AF0; --on-accent:#FFFFFF;             /* or #0B7A69 teal; #FF7A45 sunset with --ink on it */
  --r-card:32px; --r-inner:20px;
  --font:"Onest", system-ui, sans-serif;
}
body { background: radial-gradient(120% 80% at 20% 0%, var(--sky-1), transparent 60%),
                    radial-gradient(90% 70% at 100% 30%, var(--sky-3), transparent 60%), var(--sky-2); }
.glass { background: var(--glass); backdrop-filter: blur(24px) saturate(160%); border: 1px solid var(--glass-rim); }
```

- **Composition:** a large condition or place headline (`19°`, `Lisbon`) top left, a floating glass stack on the right, a horizontal strip of hours or days below.
- **Components:** glass cards with a 1px white rim; round glass icon buttons; segmented control in glass; soft line charts with one dot marking now.
- **Signature:** one real image or 3D object (a cloud, a room, a sound object) the glass layers sit over.
- **Avoid:** glass over busy photos (put a solid card there); glass on glass; purple-pink gradients; blur without a `prefers-reduced-transparency` solid fallback.

## 5. Product Stage

**For:** product and app launch pages, devices, hardware, consumer apps, portfolios of one product.
**Feels like:** the product is the hero. Huge type, a clean stage, one perfect image or 3D model.

```css
:root {
  --canvas:#FFFFFF; --stage:#F5F5F7; --ink:#111113; --ink-2:#505054; --ink-3:#6A6A6E;
  --accent:#0071E3; --on-accent:#FFFFFF;             /* or the product's own colour */
  --r-stage:40px; --r-card:28px;
  --font:"Inter Tight", system-ui, sans-serif;       /* or Manrope 600 */
}
```

- **Composition:** centred headline `64–112px`, one-line subhead, two pill actions, then the product on a full-width stage. Sections alternate stage / white; each section has one idea and one visual.
- **Components:** spec trio (three big numbers with labels), sticky buy bar with price, colour swatches as real circles, feature tiles with a crop of the product.
- **Signature:** a 3D model or photo that reacts to scroll or pointer (see [craft-3d-web](../skills/craft-3d-web/SKILL.md)).
- **Avoid:** icons instead of product shots; feature grids of identical cards; more than one accent.

## 6. Warm Studio

**For:** food and drink, hospitality, hotels, real estate, interiors, beauty, local services.
**Feels like:** warm and tactile. Cream canvas, photography first, rounded soft cards.

```css
:root {
  --canvas:#F3EEE6; --surface:#FBF8F3; --rim:rgba(40,30,20,.08);
  --ink:#1E1A16; --ink-2:#524B43; --ink-3:#6B645C;
  --accent:#C8461C; --on-accent:#FFFFFF;             /* or #5B6B2F olive, #2F5D50 pine */
  --r-card:28px; --r-inner:18px;
  --font:"Golos Text", system-ui, sans-serif;        /* or Onest; no serif accent words */
}
```

- **Composition:** large photograph card (rounded, edge to edge of its column) beside a short headline and one action; below, product or room cards that are mostly photo.
- **Components:** price and size as pills on the photo; quantity stepper in a pill; filter chips; rating as a number, not five stars.
- **Signature:** one information chip overlapping the photo's corner (`12 min · 2 km`).
- **Avoid:** stock-looking photos; beige on beige text; serif italic accent words.

## 7. Night Console

**For:** developer tools, analytics, AI products, creative and audio tools, security, monitoring.
**Feels like:** precise and focused. Dark luminance steps, crisp type, one luminous accent.

```css
:root {
  --canvas:#0B0C0F; --surface:#15171C; --raised:#1D2026; --rim:rgba(255,255,255,.07);
  --ink:#F2F3F5; --ink-2:#A3A8B3; --ink-3:#858A94;
  --accent:#5B8CFF; --on-accent:#0B0C0F;             /* or #3DDC97 mint, #FF8A3D orange; all three carry dark text */
  --r-card:20px; --r-inner:12px;
  --font:"Inter Tight", system-ui, sans-serif;  --mono:"JetBrains Mono", monospace;
}
```

- **Composition:** sidebar of icons + labels, a command bar on top, a main canvas with one large chart or editor and a narrow inspector.
- **Components:** cards defined by luminance steps, not shadows; status pills with a label; keyboard hints in small key caps; charts with a soft accent area fill.
- **Signature:** one live element (a streaming chart, a waveform, a cursor) in the accent.
- **Avoid:** neon glows everywhere; pure black `#000`; grey text below 4.5:1.

## 8. Color Pop

**For:** consumer apps, kids, events, delivery, campaigns, games, onboarding.
**Feels like:** energetic but tidy. One saturated canvas, white cards, chunky type.

```css
:root {
  --pop:#FF5A36;                                     /* or #2D5BFF cobalt, #FFC82E sun, #19C37D green */
  --surface:#FFFFFF; --ink:#141210; --ink-2:#4B4642; --ink-3:#635F5B;   /* both greys only on white cards */
  --on-pop:#141210;                                  /* white works on cobalt; on tomato from 24px up; never on sun or green */
  --r-card:32px; --r-inner:20px;
  --display:"Unbounded", system-ui, sans-serif;      /* Cyrillic; or Oswald 600 uppercase (condensed), or Rubik 800 (rounded) */
  --font:"Onest", system-ui, sans-serif;
}
```

- **Composition:** the hero is a full block of `--pop` with a huge display headline and one large photo, character or 3D object breaking out of its edge; content below on white cards.
- **Components:** chunky pill buttons (white on pop, black on white), big rounded category tiles, counters with big numbers.
- **Signature:** one object that crosses the boundary between the colour block and the white area.
- **Imagery:** a cut-out photo, a 3D object or a custom flat illustration that breaks the block’s edge.
- **Avoid:** more than one saturated colour; stickers and sparkles; display font for body text.

## 9. Quiet Future

**For:** reading, writing, transcripts, dense work tools, settings, internal tools where content leads.
**Feels like:** a clean sheet. See [quiet-future](../skills/quiet-future/SKILL.md) for tokens.

- Use when the content is text or tables and decoration would slow people down.
- Do not use it as a default for everything; that is what makes results look the same.

## 10. Dark Pop

**For:** mobile banking and finance apps, team and performance analytics, fitness, music, creator tools, crypto-free investing, gaming companions.
**Feels like:** bold and alive. Near-black screens, one glowing tonal gradient or a few solid colour blocks, huge numbers, people photos in coloured rings, a 3D render on the welcome screen.

```css
:root {
  --canvas:#0E0F12; --surface:#17181C; --raised:#212328; --light:#F6F6F4;   /* light sheet for lists */
  --ink:#F6F6F4; --ink-2:#B4B6BC; --ink-3:#93969B; --ink-on-light:#121316;
  --grad-from:#7A1E06; --grad-to:#E0965F;           /* ember; or violet #2A0E7A → #8A5BFF, or ocean #062A6B → #4FA3FF */
  --block-1:#FF5B22; --block-2:#FFD43B; --block-3:#F2F2F2;                    /* colour-block variant */
  --r-card:28px; --r-inner:18px; --r-phone:44px;
  --font:"Inter Tight", system-ui, sans-serif;      /* or Onest; numbers can use a wide or condensed display */
}
.hero-card { background: linear-gradient(180deg, var(--grad-from), var(--grad-to)); }  /* one hue, dark to light; white text stays on the dark end, --ink-on-light on the light end */
```

- **Composition:** the top half of a screen is one tonal-gradient card (balance, score) with the big number; the bottom half is a light or dark sheet with a 2×2 category grid or a list. Dashboards use solid colour blocks (orange, yellow, white) inside dark cards.
- **Components:** big numbers with grey decimals (`$1,842.56`); line chart with a black or white tooltip pill; 2×2 category cards with value and delta; floating dark dock with round icons and a white active circle; avatar photos in coloured rings; a tick-bar meter (many thin vertical ticks shading into the accent); app or brand logos in rounded squares.
- **Signature:** a 3D render on the onboarding screen (a card, a device, an object) under a big two-weight white headline, and one tonal gradient that carries the brand.
- **Present it:** as two or three tilted phones on a scene in the gradient’s hue (see [device mockups](./device-mockups.md)).
- **Avoid:** multi-hue gradients (purple to pink to cyan); more than one gradient per screen; neon glows on text; grey text below 4.5:1 on dark.

---

## Shared rules for every direction

1. **One focal point per view.** One big number, one photo, one 3D subject, or one coloured card leads.
2. **One accent object per view.** The rest is neutral, tints or black.
3. **Real content.** Real-looking names, prices with cents, times, photos or 3D; no lorem, no emoji in UI.
4. **Type does the work.** One family (plus one display face for headlines or numbers in Color Pop and Dark Pop, plus mono only in Night Console), 2–3 weights, big contrast in size.
5. **Rounded and consistent.** A radius system (frame > card > inner > pill) with concentric nesting.
6. **States are designed.** Hover, pressed, selected, disabled, empty, loading and error look like part of the same shot.
7. **Present the result.** Screens are shown in devices on a scene, as in [device mockups](./device-mockups.md).
