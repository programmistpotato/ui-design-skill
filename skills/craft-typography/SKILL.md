---
name: craft-typography
description: >-
  Enforces typographic craft for any typeface: editorial serif + tight sans
  pairings, monospace live telemetry, optical tracking, tabular-nums, 55-72ch
  measure, and text-wrap balance/pretty. Use when styling headings, metrics,
  or copy. Skip for palette or layout grid rules.
---

# Craft: Typography & Numeric Discipline

* **Owns:** Scale hierarchy, optical tracking, leading, measure, wrapping, `tabular-nums`, truncation.
* **Defer:** Color contrast -> [craft-color](../craft-color/SKILL.md); UX wording -> [craft-accessibility-writing](../craft-accessibility-writing/SKILL.md).

---

## 1. Award-Winning Type Pairings & Metrics (Any Brand Font)

* **Pairing Pattern (CSSDA / Dribbble):** Contrast an **editorial serif** or **tight grotesque display** (`-0.025em`) against crisp **sans UI** (`14–16px`) and **monospace micro-telemetry** (`INC-2042`, `NYC • 09:41`, `⌘K`).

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
