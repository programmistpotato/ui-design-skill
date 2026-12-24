---
name: design-recipes
description: >-
  Starting points by product type: healthcare, dashboards, banking, fitness,
  tasks, education, weather and travel, AI assistants, product launches, food,
  hotels, mobility, developer tools, events, reading. Each recipe names a
  visual direction, accent, hero composition and signature. Use at the start of
  a new screen or product.
---

# Design Recipes (pick one, then write the `<design-lock>`)

A recipe pairs a product type with a [visual direction](../visual-directions/SKILL.md), an accent and a signature. Adapt it to the user’s task and any existing brand. Full tokens are in the [direction library](../../references/direction-library.md); patterns are in [craft-patterns](../craft-patterns/SKILL.md). Finish every recipe with [polish](../craft-polish/SKILL.md).

| Product type | Direction · accent | Hero | Signature | Patterns |
| :--- | :--- | :--- | :--- | :--- |
| **Healthcare, clinics, patient portals** | Soft Bento · cobalt `#1F4FFF` or teal `#0E7C66` | H2 Bento | 3D subject or photo with anchored chips; black alert card | P1 P2 P4 P11 |
| **B2B dashboards, admin, CRM** | Soft Bento · coral `#FF5B2E` (dark text on it) or cobalt | D1 rail + KPI row | One cobalt bar in a muted chart; KPI cards with delta pills | P1 P3 P4 P5 |
| **Banking, budgeting (mobile)** | Dark Pop · ember gradient `#7A1E06 → #E0965F` | M1 tonal hero + M3 onboarding | Balance with grey cents on the gradient card; 3D card render on onboarding; tooltip pill on the chart | P1 P3 P4 P5 P6 |
| **Banking, budgeting (web)** | Ink and Lime · lime `#D4FF3F` | D2 dark hero card | Balance at `64–88px` with grey cents; lime only for now | P1 P3 P4 P5 P6 |
| **Team analytics, HR, performance** | Dark Pop · violet `#2A0E7A → #8A5BFF` | M2 score | Huge score, tick-bar meter, people in coloured rings | P4 P5 P11 |
| **POS, café or restaurant till** | Soft Bento, light · orange `#FF5A1F` | D4 POS | Item photo grid, order ticket with one big pay button, then D5 floor plan with table status | P1 P10 P11 |
| **Fitness, sport, energy** | Ink and Lime · amber `#FFB443` or mint | D2 | Ring or capsules for today’s goal | P4 P5 P6 |
| **Tasks, habits, team apps** | Pastel Tiles · black actions | H3 Mosaic | Oversized `7/12` tile with capsule progress | P2 P5 P8 P10 P11 |
| **Education, kids learning** | Pastel Tiles or Color Pop `#2D5BFF` | H3 / H5 | Lesson tiles in tints, one big progress ring | P2 P5 P11 |
| **Weather, travel, wellness, smart home** | Airy Glass · azure `#1F6AF0` or sunset `#FF7A45` (dark text on it) | H6 Sky | Huge condition or place word; hourly strip in glass | P10 P11 |
| **AI assistant, notes** | Airy Glass or Quiet Future | H6 / reading sheet | Text that sharpens as it becomes current | P11 P12 |
| **Product or app launch, devices** | Product Stage · product colour | H4 Stage | Product on a stage, spec trio, colour swatches | P1 P10 |
| **Food and drink, cafés** | Warm Studio · terracotta `#C8461C` | H1 Split | Photography first; price chip on the photo | P10 P11 |
| **Hotels, real estate, interiors** | Warm Studio · olive `#5B6B2F` or pine `#2F5D50` | H1 Split | Large photo with a rating card overlapping its edge | P1 P10 |
| **Mobility, rentals, logistics** | Soft Bento or Warm Studio · orange `#F2762E` | D3 map + panel | Map or vehicle beside a light panel; one coloured action in a dark dock | P1 P2 P10 |
| **Developer tools, analytics, audio** | Night Console · `#5B8CFF` or mint `#3DDC97` | D1 | One live element (stream, waveform) in the accent | P1 P11 |
| **Events, delivery, campaigns** | Color Pop · tomato `#FF5A36` or sun `#FFC82E` | H5 Block | One object crossing the colour block’s edge | P8 P10 |
| **Reading, transcripts, settings** | Quiet Future · cobalt `#2B50FF` | Reading sheet | Current sentence in full ink, the rest grey | P11 P12 |
| **Playable hardware** | Product Stage · material or control colour | Keep the instrument in reach | Map the [moving surface](../craft-webgl/SKILL.md) to actual controls and sound | P14 P15 |
| **Portfolio or exhibition** | Editorial · palette from the selected work | Artwork, caption and index | Switch projects and change the construction of the work. Put study notes one action away | P12 P15 |
| **Scenic visit or event** | Photographic · local light | Panoramic view with an open horizon | Use the selected time for the simulated scene and the booking summary | P15 |

## How to use

1. Match the product to a row; if two fit, pick the one that differs from the last project.
2. Write the `<design-lock>` (see [SKILL.md](../../SKILL.md)) with the direction, accent, font, hero and signature.
3. Build with [polish](../craft-polish/SKILL.md) and run its screenshot test.
4. If the result feels generic, check the [template pitfalls](../anti-ai-slop/SKILL.md) and switch composition before changing colours.

## Holds in every recipe

* Check foreground contrast on each surface in each supported theme.
* One focal moment per view: one big number, or one photo, or one 3D subject, or one coloured card.
* Money benefits from aligned or tabular digits. Aim for 44 CSS px touch targets where feasible and check smaller controls against the applicable accessibility requirements.
