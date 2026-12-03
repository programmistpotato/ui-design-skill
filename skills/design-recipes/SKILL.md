---
name: design-recipes
description: >-
  Ready-to-use design starting points by product type: finance, health,
  productivity, AI assistant, mobility, food and drink, logistics, education,
  kids, creative tools, automotive. Each recipe gives a palette, type approach,
  signature element and the patterns to combine. Use at the start of a new
  screen or product when the user has not specified a look.
---

# Design Recipes (pick one, then write the `<design-lock>`)

Each recipe is a **starting point**, not a template. Change the hue, keep the structure. Palettes were read from 17 current shots ([reference-analysis](../../references/reference-analysis.md)); patterns are in [craft-patterns](../craft-patterns/SKILL.md).

| Product type | Palette (canvas / ink / accent) | Type | Signature | Patterns |
| :--- | :--- | :--- | :--- | :--- |
| **Finance, banking** | `#F5F1EB` / `#1B1714` / `#E8582F` hero gradient | Tight grotesque; dimmed cents | Hero gradient dissolves into a card grid | P1 P3 P4 P5 P6 P7 |
| **Health, wellness** | `#E4E4E4` shell `#101010` / lime `#B5D04D` + lavender `#7D7897` | Grotesque `600`, small mono labels | Overlapping circles as data; unequal bento | P1 P2 P4 P6 |
| **Productivity, automation** | `#EFF2F8` or sage `#DCE5DC` / `#1D2420` / pastel tints | Mixed-weight headlines | Capsule quota meters, round black icon buttons | P2 P5 P8 P10 P11 |
| **AI assistant, meetings** | Mist gradient `#8FA3F2→#F1C9A5` + sheet `#FBFBFC` / `#14161B` / `#4F6BF0` | `24–28px` reading size, mono timestamps | Dim past, full-ink present; inline AI pill | P9 P11 P12 |
| **Mobility, rentals** | `#D9D9D2` / `#0F100F` / amber `#ED7013` | Clean sans, large product name | Full-bleed map or product photo beside a light panel | P1 P10 P11 |
| **Food and drink** | Photo-led; `#F8F8F9` / `#17150A` / `#6D995D` | Expressive italic serif for product names | Full-bleed photography with overlaid title | P10 P11 |
| **Logistics, tracking** | `#FBF2EF` / `#130B09` / terracotta `#B15741` | Sans `600`, route codes in mono | Ticket-style cards, floating dock with one orange action | P2 P10 |
| **Education (adult)** | `#E5E3EB` / `#131316` / lilac `#AD9BCC` + mint `#A7C8C4` | Rounded geometric sans | Tonal cards, circular gauge, calendar | P2 P5 P11 |
| **Kids, playful** | `#D27F62` / `#1D110B` / orange `#FC1B02` + lime `#8FEE0E` | Heavy condensed uppercase display | Flat bold stickers, big character art, tight crop | P8 |
| **Creative tools** | `#020201` / `#FEFEFD` / yellow `#E4B41C` | Rounded sans `700`, large cards | Colour-blocked backdrop with white feature cards | P1 P11 |
| **Automotive, devices** | `#050505` / `#FEFEFE` / violet `#4D26E8` + amber `#FF8D07` | Mono labels, tabular IDs | Perforated ticket cards, gradient health meters | P4 P5 |
| **Team analytics (dark)** | `#04010C` / `#FDFDFE` / `#2E1BB9` + red `#D3211B` | Huge numerals, mono captions | Avatar halos, tick-mark meters | P5 P9 |

## How to use

1. Match the product to a row. If none fits, take the nearest and change the **hue only**.
2. Write the `<design-lock>` with the recipe's palette, type and signature (see [SKILL.md](../../SKILL.md)).
3. Use at most **two** accents. Everything else is canvas, ink and tints of the main hue.
4. Check against [anti-ai-slop](../anti-ai-slop/SKILL.md), then run the auditor.

## Constraints that hold in every recipe

* Near-black is a tinted black (`#14161B`, `#17120F`), never `#000`. Off-white is warm or cool to match.
* One focal moment per view: one gradient, or one big number, or one photo.
* Numbers use `tabular-nums`; money gets dimmed cents.
* Controls are `44px`; the primary action is the darkest element on screen.
