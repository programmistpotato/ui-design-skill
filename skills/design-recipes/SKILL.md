---
name: design-recipes
description: >-
  Starting points by product type: finance, health, productivity, AI assistant,
  mobility, food and drink, logistics, education, kids, creative tools,
  automotive. Each recipe gives a palette, type approach, signature element and
  the patterns to combine. Use at the start of a new screen or product.
---

# Design Recipes (pick one, then write the `<design-lock>`)

A recipe is a starting point for a new layout. Adapt structure and styling to the user’s primary task and any existing brand. [Quiet Future](../quiet-future/SKILL.md) is available when the brief leaves the direction open. Palettes below are original to this suite. Patterns are in [craft-patterns](../craft-patterns/SKILL.md).

| Product type | Canvas / ink / accent | Type | Signature | Patterns |
| :--- | :--- | :--- | :--- | :--- |
| **Default: Quiet Future** | `#F3F5F9` / `#0E1014` / `#2B50FF` | Medium-weight display, `-0.045em` | One accent object, one domain-specific detail | P1 P3 P5 P8 P11 |
| **Finance, banking** | `#F3F5F9` / `#0E1014` / `#2B50FF` hero card | Big tabular balance, dimmed cents | Accent balance card over a calm grid | P1 P3 P4 P5 P6 |
| **Healthcare, clinics, patient portals** | [Soft Bento](../soft-bento/SKILL.md) with white surfaces, graphite text, one action color and restrained status tints | Mixed-weight headline, tabular numbers with units | Emergency and booking paths for a clinic, next visit for a portal, action queue for a dashboard | P1 P2 P4 P11 |
| **Health, wellness** | `#EEF2EE` / `#121512` / `#3FAE6B` + `#C9E86B` | Medium grotesque, mono vitals | Unequal bento, rings or circles as data | P1 P2 P4 P6 |
| **Productivity, automation** | `#F2F4F1` / `#151A17` / tints `#DDEFE4` `#E7E3FA` `#FBE3EA` | Mixed-weight headlines | Quota capsules, round black buttons | P2 P5 P8 P10 P11 |
| **AI assistant, notes** | `#F3F5F9` / `#0E1014` / `#2B50FF` | `24–28px` reading size, mono times | Text that sharpens as it becomes current | P11 P12 |
| **Mobility, rentals** | `#E6E6E1` / `#111211` / `#F2762E` | Large product name, plain sans | Map or product photo beside a light panel | P1 P10 P11 |
| **Food and drink** | `#F7F6F2` / `#151410` / one brand hue | Expressive display for product names | Photography first, controls as pills | P10 P11 |
| **Logistics, tracking** | `#FAF5F2` / `#17100D` / `#C4532F` | Route codes in mono | Ticket-edge cards, dock with one action | P2 P10 |
| **Education** | `#EEEDF5` / `#141418` / tints `#D9D0F0` `#CFE7E2` `#F5ECC8` | Rounded sans | Tonal cards, circular gauge | P2 P5 P11 |
| **Kids, playful** | `#F6E9DF` / `#1C120C` / `#FF4A1C` + `#A6F03A` | Heavy condensed caps | Flat stickers, one big character | P8 |
| **Creative tools** | `#0D0D0C` / `#FAFAF8` / `#F2C230` | Rounded sans `700` | Colour-blocked stage, white cards | P1 P11 |
| **Automotive, devices** | `#0B0B0C` / `#F6F6F7` / `#5B3CF0` + `#FF9A1F` | Mono IDs | Perforated ticket cards, gradient meters | P4 P5 |

## How to use

1. Match the product to a row. If none fits, use Quiet Future.
2. Write the `<design-lock>` (see [SKILL.md](../../SKILL.md)) with the row's palette, type and signature.
3. Choose a clear accent for the main action and keep semantic status colors distinct.
4. Check the real content, interaction states, and responsive hierarchy. Use the [template pitfalls](../anti-ai-slop/SKILL.md) when the screen feels generic.

## Holds in every recipe

* Check foreground contrast on each surface in each supported theme.
* One focal moment per view: one big number, or one photo, or one gradient.
* Money benefits from aligned or tabular digits. Aim for 44 CSS px touch targets where feasible and check smaller controls against the applicable accessibility requirements.
