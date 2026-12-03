---
name: craft-typography
description: >-
  Enforces typographic craft for any typeface: optical tracking, line-height
  ratios, 55-72ch measure, tabular-nums, balanced headline wrapping, and crisp
  rendering. Use when styling headings, body copy, metrics, or tables.
---

# Craft: Typography & Numeric Discipline

Typography builds 80% of interface hierarchy. Apply these optical rules to **the product's own typeface** (serif, neo-grotesk, geometric sans, or system font).

## Scope
* **Owns:** Type scale hierarchy, tracking (`letter-spacing`), leading (`line-height`), line length, wrapping, numeric alignment, and truncation.
* **Does Not Own:** Text color contrast ([craft-color](../craft-color/SKILL.md)) or UX copywriting ([craft-accessibility-writing](../craft-accessibility-writing/SKILL.md)).

---

## 1. Exact Optical Metrics (Any Typeface)

| Role | Size Range | Weight | Line Height | Tracking (`letter-spacing`) |
| :--- | :--- | :--- | :--- | :--- |
| **Display / Hero** | `36–72px` | `600–700` | `1.05–1.12` | `-0.025em` to `-0.03em` |
| **Section Title** | `22–32px` | `600–700` | `1.15–1.25` | `-0.015em` to `-0.02em` |
| **Card / Subhead** | `16–20px` | `600` | `1.25–1.35` | `-0.01em` |
| **Body Copy** | `14–17px` | `400` | `1.45–1.55` | `0em` to `-0.006em` |
| **Dense UI / Desktop** | `13–14px` | `400–500` | `1.35–1.45` | `0em` |
| **Meta / Caption** | `11–12px` | `500` | `1.30–1.40` | `+0.005em` to `+0.02em` (all-caps) |

* **Floor:** Keep readable UI copy $\ge 12\text{px}$ (`11px` absolute minimum for micro-badges).
* **Measure:** Cap long-form paragraphs at `55ch–72ch` (`max-width: 65ch`) so eyes never lose their place returning to the next line.

---

## 2. Mandatory Typographic Polish

```css
/* 1. Crisp Retina subpixel rendering */
body {
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

/* 2. Prevent orphan words on headlines and ragged body blocks */
h1, h2, h3 { text-wrap: balance; }
p          { text-wrap: pretty; }

/* 3. Zero horizontal jitter on timers, prices, badges, and table columns */
.metric, time, td.num, .badge-count {
  font-variant-numeric: tabular-nums;
}
```

---

## 3. Hierarchy & Truncation Rules

* **4-Step Clarity:** Every card or row should clearly distinguish Primary (`1.0` opacity, `600` weight) from Secondary (`0.60–0.70` opacity, `400` weight) — avoid 5 subtle gray shades that blur hierarchy.
* **Graceful Overflow:** Never let long user strings blow out flex rows (`min-width: 0` on flex children!). For single-line truncation, use `text-overflow: ellipsis` paired with full-value reveal on focus/hover or detail view; prefer `2`-line `line-clamp` over aggressive 1-line clipping where space permits.
* **Never Use All-Caps For Long Labels:** Reserve uppercase solely for brief `11–12px` section kickers (`1–3` words) with `+0.04em` tracking.
