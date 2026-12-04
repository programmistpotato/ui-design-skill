---
name: craft-typography
description: >-
  Typographic craft for modern product UI: one well-chosen family, mixed-weight
  headlines, big numbers with small units, optical tracking, tabular-nums,
  55-72ch measure, text-wrap balance/pretty, and fonts that support Cyrillic.
  Use when styling headings, metrics, or copy. Skip for palette or layout.
---

# Craft: Typography & Numeric Discipline

* **Owns:** Scale hierarchy, optical tracking, leading, measure, wrapping, `tabular-nums`, truncation.
* **Defer:** Color contrast -> [craft-color](../craft-color/SKILL.md); UX wording -> [craft-accessibility-writing](../craft-accessibility-writing/SKILL.md).

---

## 1. Award-Winning Type Pairings & Metrics (Any Brand Font)

* **Default pattern:** one grotesque family for everything. Contrast comes from **size** (a `64px` headline over `16px` body), **weight** (`600` key phrase, `400` grey continuation) and **grey tiers**, not from a second typeface. Mono is only for code, IDs and timecodes in tools that need them; uppercase mono micro-labels on every card read as generated. See [polish](../craft-polish/SKILL.md) for the full scale.

| Role | Size | Weight | Line Height | Tracking |
| :--- | :--- | :--- | :--- | :--- |
| **Display / Hero** | `36–72px` | `600–700` | `1.05–1.12` | `-0.025em` to `-0.03em` |
| **Section Title** | `22–32px` | `600–700` | `1.15–1.25` | `-0.015em` to `-0.02em` |
| **Body Prose** | `14–17px` | `400` | `1.45–1.55` | `0em` to `-0.006em` |
| **Dense UI / Mono Meta** | `12–14px` | `400–500` | `1.35–1.45` | `0em` (`+0.04em` uppercase kickers) |

* **Measure & Floor:** Cap paragraphs at `55ch–72ch`; never set readable text `< 12px` (`11px` micro-badges max).

## 2. Mandatory CSS Polish

```css
body { -webkit-font-smoothing: antialiased; -moz-osx-font-smoothing: grayscale; }
h1, h2, h3 { text-wrap: balance; }
p { text-wrap: pretty; max-width: 65ch; }
.metric, time, td.num, .kpi { font-variant-numeric: tabular-nums; }
```

| Ban | Replace With |
| :--- | :--- |
| `0em` tracking on `40px+` headlines | `-0.025em` to `-0.03em` optical display tracking |
| Proportional digits in KPIs/timers/tables | `font-variant-numeric: tabular-nums` |
| Unbounded `120ch` paragraphs or `min-width: auto` overflow | `max-width: 65ch` prose + `min-width: 0` on flex children |

## 3. Choosing Fonts That Don't Break

System stacks look right on a Mac and wrong elsewhere: `-apple-system` becomes Segoe UI on Windows and Roboto on Android, and tight tracking tuned for SF Pro turns cramped. **Ship a web font** unless the product must feel native.

| Role | Free pick (OFL) | Why | Cyrillic |
| :--- | :--- | :--- | :--- |
| UI + display grotesque | **Onest** | Neutral, slightly rounded, holds tight tracking at 500 | Yes |
| Friendly geometric, chunky numbers | **Manrope** | Wide, warm, great at `700–800` for big numbers (Pastel Tiles) | Yes |
| Crisp tech grotesque | **Inter Tight**, **Geologica** | Tight and precise for money and data (Ink and Lime, Night Console, Product Stage) | Yes |
| Soft rounded | **Rubik** | Friendly for kids, consumer and education | Yes |
| Chunky display for campaigns | **Unbounded** | Wide and loud for one headline (Color Pop); never for body text | Yes |
| UI + display, more neutral | **Golos Text** | Calm, warm, readable (Warm Studio) | Yes |
| Mono for code and IDs only | **JetBrains Mono**, **Geist Mono** | Clear `0`/`O`, good at 11–13px | JetBrains: yes |
| Huge condensed bold for posters, sport, events, giant numbers | **Oswald**, **Anton**, **Big Shoulders Display** | Huge uppercase headlines with real presence; pair with a calm grotesque for body text | Oswald: yes; Anton, Big Shoulders: Latin only |
| A serif for editorial brands | **Instrument Serif**, **Newsreader** | Only when the whole brand is editorial and the serif is used consistently; never as a single italic accent word inside a sans headline (a generated tell) | Check per font; Instrument Serif is Latin only |

Rules:

* **One family is usually enough.** Add a second only for a real role (a display face for one campaign headline, mono for code). Mixing in an italic serif accent word reads as generated.
* **Vary the family between projects.** The direction suggests one; do not put Onest on everything.
* **Check the language first.** If the product has Russian, Ukrainian or Greek text, every family that renders it must support that script; otherwise the browser mixes fallback glyphs mid-word.
* **Load properly:** `preconnect` to the font host, request only used weights (`400;500;600`), `display=swap`, and keep a matched fallback stack after the web font.
* **Re-tune tracking per font.** `-0.045em` suits SF Pro and Onest at 500; wide faces need `-0.02em`; never tighten text under `16px`.
* **Never** Inter at default tracking for headlines, Poppins for product UI, or more than one display face.

```html
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Onest:wght@400;500;600&family=JetBrains+Mono:wght@400;500&display=swap" />
```

```css
:root {
  --font: "Onest", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
  --mono: "JetBrains Mono", ui-monospace, "SF Mono", Menlo, monospace;
}
```
