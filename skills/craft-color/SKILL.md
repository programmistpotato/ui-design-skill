---
name: craft-color
description: >-
  Enforces semantic color restraint: neutral/parchment/obsidian canvases + 1
  surgical accent (90/10), soft light ink, luminance-stepped Dark Mode, and
  WCAG 2.2 contrast floors. Use when defining palettes or dark mode. Skip for
  surface shadows or typography.
---

# Craft: Color, Luminance & Contrast

* **Owns:** 90/10 neutral discipline, Light/Dark luminance stepping, dark-mode accent tuning, WCAG contrast.
* **Defer:** Aesthetic direction presets -> [award-patterns-and-directions.md](../../references/award-patterns-and-directions.md); Shadows -> [craft-surfaces](../craft-surfaces/SKILL.md).

---

## 1. 90/10 Discipline & Non-Generic Canvases

* **Keep 90% Neutral:** Use warm parchment (`#F4EFE6`), crisp studio off-white (`#F8F9FA`), or matte obsidian (`#0C0E12`) as your base — then fire **one** surgical accent (e.g., electric cobalt `#1B56FF`, acid lime `#C4FF00` on dark, deep terracotta `#9A3412`, or emerald `#0F766E`).
* **Soft Light Ink:** Never pair stark `#000000` ink on `#FFFFFF`; use `#18181B`, `#1C1917`, or `#101828`.
* **Semantic Isolation:** Reserve red, amber, and green strictly for error/warning/success status — never decorative backgrounds.

## 2. Luminance-Driven Dark Mode

Step luminance upward as surfaces move closer to the user (never drop black shadows on dark backgrounds):

```text
Base Canvas (#09090B - #0C0E12) -> Card (#14171F - #18181B) -> Elevated Popover (#1F232D - #27272A)
```

* **Tune Dark Accents:** Raise OKLCH lightness `~+6%` and trim extreme chroma in Dark Mode so saturated blues/reds don't halate.

## 3. Hard Contrast & Status Floors (Blocking)

* Normal text: **`>= 4.5:1`** · Large text (`>= 18px` / `14px bold`), icons, borders, focus rings: **`>= 3.0:1`**.
* **Never Color Alone:** Pair status colors with an icon (`check`, `alert`) or text label (`Failed`, `Healthy`).

| Ban | Replace With |
| :--- | :--- |
| Multi-color rainbow or purple SaaS gradients | Neutral/parchment/obsidian canvas + 1 sharp accent |
| Pure `#000000` body text on `#FFFFFF` | Deep neutral ink (`#18181B` / `#101828`) on tinted canvas |
| Pure `#FFFFFF` text on `#000000` or muddy gray shadows | `#F4F4F6` ink + `#0C0E12 -> #14171F -> #1F232D` luminance steps |

## 4. Build a Palette in Five Steps

1. **Pick one accent** from the product's meaning (money → ultramarine or green, food → warm, health → calm green). Check it on white at `>= 4.5:1` for text, `>= 3:1` for fills with white text.
2. **Tint the canvas toward it.** A blue accent gets a cool canvas (`#F3F5F9`), an orange accent a warm one (`#F7F4EF`). This is what makes a palette feel designed.
3. **Tint the ink the same way.** `#0E1014` (cool) or `#17120F` (warm), never `#000`.
4. **Derive three tints** of the accent for chips, selected rows and meters (`8%`, `14%`, `22%` over the canvas).
5. **Add status colours last**, muted, and only where they mean something.

```css
/* Quiet Future, cool */
--canvas:#F3F5F9; --surface:#FFFFFF; --rim:#E3E7EE; --ink:#0E1014; --ink-2:#5D6472; --accent:#2B50FF; --tint:#E9EEFF;
/* Same structure, warm */
--canvas:#F7F4EF; --surface:#FFFFFF; --rim:#ECE6DD; --ink:#17120F; --ink-2:#6F675E; --accent:#E8582F; --tint:#FBE4DA;
```
