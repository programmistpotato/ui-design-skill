# UI kit

Finished components on CSS tokens, plus the ten [directions](../../references/direction-library.md) as token sets. Start every new screen here instead of drawing buttons, cards and charts from scratch. [Live demo](./index.html): switch directions and watch one screen change look.

```html
<html data-direction="soft-bento">  <!-- or dark-pop, pastel-tiles, color-pop, ink-lime, airy-glass,
                                         product-stage, warm-studio, night-console, quiet-future -->
<link rel="stylesheet" href="kit.css">
<link rel="stylesheet" href="directions.css">
```

In React, copy both files into `src/styles/` and import them once. Override any token for the brand (`--accent`, `--font`, radii) on the same element. Load only the font the direction uses:

| Direction | Google Fonts family |
| :--- | :--- |
| Soft Bento, Color Pop body, Airy Glass, Quiet Future | Onest 300–600 |
| Dark Pop, Ink and Lime, Product Stage, Night Console | Inter Tight 300–600 |
| Pastel Tiles | Manrope 500–800 |
| Warm Studio | Golos Text 400–600 |
| Color Pop display | Unbounded 600–700 |

## Components

| Class | What it is |
| :--- | :--- |
| `k-display`, `k-title` + `.soft` span | Two-weight headlines |
| `k-lead`, `k-label`, `k-num` + `small` | Body, labels, big numbers with small units |
| `k-frame`, `k-card` (`.dark`, `.accent`, `.t1`–`.t4`), `k-card-head`, `k-bento` (`.split`, `.thirds`; children `.span-2`, `.tall`) | Surfaces and the bento grid. All of them become one column on phones |
| `k-stage`, `k-rail` | Centred hero stage; icon rail with content, the rail turns into a top row on phones |
| `k-btn` (`.primary`, `.accent`, `.soft`, `.ghost`) + `k-ic` | Pill buttons with a rotating arrow circle |
| `k-circle` (`.dark`) | Round icon buttons |
| `k-chip`, `k-delta` (`.down`), `k-tabs` | Status chips, delta pills, segmented tabs |
| `k-bars` (`i.now`), `k-meter` (`i.on`), `k-ring` (`--v`) | Bar chart with one accent bar, tick meter, progress ring |
| `k-row`, `k-avatar`, `k-stack` | List rows and avatar stacks |
| `k-field`, `k-input` | Labelled pill inputs |
| `k-between`, `k-cluster` | Layout helpers: ends apart, wrapping row |
| `k-rise` (`--d`) | Arrival motion, off with reduced motion |

Set columns with these classes, not with an inline `grid-template-columns`, which would beat the phone rule. Every direction passes `scripts/audit_page.mjs` without a FAIL; keep it that way when you add a component.

Ready compositions built from these classes are in [compositions](../../references/compositions.md).
