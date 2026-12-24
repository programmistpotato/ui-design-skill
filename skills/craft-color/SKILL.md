---
name: craft-color
description: >-
  Color craft: a canvas, surface and ink tinted together, one accent object per
  view, pastel tile sets, luminance-stepped dark mode, and WCAG 2.2 contrast
  floors. Use when defining palettes or dark mode. Skip for shadows or type.
---

# Craft: Color, Luminance & Contrast

* **Owns:** 90/10 neutral discipline, Light/Dark luminance stepping, dark-mode accent tuning, WCAG contrast.
* **Defer:** Ready palettes per direction -> [direction library](../../references/direction-library.md); Shadows -> [craft-surfaces](../craft-surfaces/SKILL.md).

---

## 1. 90/10 Discipline & Non-Generic Canvases

* **One accent object per view:** a calm base (cool grey, cream, white, a pale sky, or near-black) plus **one** accent for the primary action or the live value. Pastel tiles (lavender, lime, peach, mint) are allowed as a family of up to four for cards, never for text. A single saturated canvas (Color Pop) counts as the accent; then everything on it is white or black.
* **Do not reuse one accent everywhere.** Pick the accent from the product (health: cobalt or teal; money: lime or green; food: terracotta; tools: soft blue or mint; events: tomato or sun).
* **Soft Light Ink:** Never pair stark `#000000` ink on `#FFFFFF`; use `#18181B`, `#1C1917`, or `#101828`.
* **Semantic Isolation:** Reserve red, amber, and green strictly for error/warning/success status — never decorative backgrounds.

## 2. Luminance-Driven Dark Mode

Step luminance upward as surfaces move closer to the user (never drop black shadows on dark backgrounds):

```text
Base Canvas (#09090B - #0C0E12) -> Card (#14171F - #18181B) -> Elevated Popover (#1F232D - #27272A)
```

* **Tune Dark Accents:** Raise OKLCH lightness `~+6%` and trim extreme chroma in Dark Mode so saturated blues/reds don't halate.

## 3. Hard Contrast & Status Floors (Blocking)

* Normal text: **`>= 4.5:1`** · Large text (`>= 24px`, or `>= 18.66px` bold), icons, field borders, focus rings: **`>= 3.0:1`**.
* **Check the pairs people forget:** the third grey on tinted cards, white on the accent, text on both ends of a gradient, placeholders, hover fills, the dark theme.
* **Never Color Alone:** Pair status colors with an icon (`check`, `alert`) or text label (`Failed`, `Healthy`).

| Ban | Replace With |
| :--- | :--- |
| Multi-color rainbow or purple SaaS gradients | Calm base + 1 accent, or one soft sky field (Airy Glass), or one saturated block (Color Pop) |
| Pure `#000000` body text on `#FFFFFF` | Deep neutral ink (`#18181B` / `#101828`) on tinted canvas |
| Pure `#FFFFFF` text on `#000000` or muddy gray shadows | `#F4F4F6` ink + `#0C0E12 -> #14171F -> #1F232D` luminance steps |

## 4. Build a Palette in Five Steps

1. **Pick one accent** from the product's meaning (money → ultramarine or green, food → warm, health → calm green). Check it at `>= 4.5:1` both as text on white and as a fill under white labels (`3:1` is enough only for large text and icons).
2. **Tint the canvas toward it.** A blue accent gets a cool canvas (`#F3F5F9`), an orange accent a warm one (`#F7F4EF`). This is what makes a palette feel designed.
3. **Tint the ink the same way.** `#0E1014` (cool) or `#17120F` (warm), never `#000`. Two greys follow it, and the paler one still reaches `4.5:1` on the canvas and on every tint; anything paler is for lines and empty bars.
4. **Derive three tints** of the accent for chips, selected rows and meters (`8%`, `14%`, `22%` over the canvas).
5. **Add status colours last**, muted, and only where they mean something.

```css
/* Quiet Future, cool */
--canvas:#F3F5F9; --surface:#FFFFFF; --rim:#E3E7EE; --ink:#0E1014; --ink-2:#4B515C; --ink-3:#656B75; --accent:#2B50FF; --tint:#E9EEFF;
/* Same structure, warm */
--canvas:#F7F4EF; --surface:#FFFFFF; --rim:#ECE6DD; --ink:#17120F; --ink-2:#524B43; --ink-3:#6B645C; --accent:#C8461C; --tint:#FBE4DA;
```
