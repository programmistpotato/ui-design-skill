---
name: craft-color
description: >-
  Enforces semantic color architecture: neutral canvas discipline, 1-accent
  restraint, luminance-driven Dark Mode elevation, dark-mode accent tuning, and
  WCAG contrast floors. Use when defining palettes, themes, or states.
---

# Craft: Color, Luminance & Contrast

Color guides attention — it should never decorate noise. Preserve the product's brand palette while disciplining surface hierarchy and contrast.

## Scope
* **Owns:** Surface layering, accent restraint, Light/Dark luminance rules, OKLCH/perceptual balance, and WCAG contrast thresholds.
* **Does Not Own:** Shadows or translucent blur mechanics ([craft-surfaces](../craft-surfaces/SKILL.md)).

---

## 1. Neutral Canvas + Single Accent Discipline

* **90 / 10 Ratio:** Keep ~90% of any workspace neutral. Reserve the brand's primary accent strictly for clickable actions, active selections, and focus rings.
* **Avoid Pure `#000000` Ink on Light Web Surfaces:** Stark `#000` on `#FFF` causes harsh halation on high-DPI displays. Use deep charcoal ink (e.g., `#18181B` or `#1D1D1F`) over a softly tinted canvas (`#F5F5F7` or `#F8F8FA`) so crisp `#FFFFFF` elevated cards pop effortlessly.
* **Semantic Separation:** Keep destructive (`red`), caution (`amber/orange`), and success (`green`) colors strictly for status meaning — never as decorative card backgrounds behind unrelated features.

---

## 2. Luminance-Driven Dark Mode

Drop shadows disappear against dark backgrounds. Express elevation by **stepping surface luminance upward** as layers move closer to the user:

```text
Base Canvas        ->  Card / Surface      ->  Elevated Popover / Modal
#09090B - #0D0D10  ->  #161619 - #1C1C1F   ->  #222226 - #2A2A2E
                       (+ 1px rgba(255,255,255,0.08) rim)
```

* **Dark-Mode Accent Tuning:** Highly saturated brand blues, purples, or reds vibrate painfully against `#0B0B0E`. Slightly **raise lightness and lower chroma** (`~+6%` lightness in OKLCH) in Dark Mode so buttons and links stay crisp without eye strain.
* **Never Invert Blindly:** Avoid pure `#FFFFFF` blocks on dark canvases; cap high-contrast dark text at `#F4F4F6` (`95%` white) and muted secondary copy at `rgba(235, 235, 245, 0.62)`.

---

## 3. Hard Contrast & Status Floors (Blocking)

| Element | Minimum Contrast Ratio (WCAG 2.2) |
| :--- | :--- |
| Normal text (`< 18px` regular / `< 14px` bold) | **`>= 4.5 : 1`** |
| Large text, headings, icons, borders, focus rings | **`>= 3.0 : 1`** |

* **Never Rely on Color Alone:** Always pair red/green status dots or borders with an icon (`check`, `alert`) or explicit text label (`Failed`, `Connected`) for color-vision accessibility.
