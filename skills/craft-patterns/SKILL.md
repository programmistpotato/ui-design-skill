---
name: craft-patterns
description: >-
  Fifteen reusable UI patterns that separate polished product design from default
  templates: shell-in-shell, tonal cards, dimmed decimals, delta pills, segmented
  meters, hatched projections, dissolving hero gradients, mixed-weight headlines,
  dark transport pills, floating pill navigation, round icon buttons, typographic
  state, persistent editorial rail, expandable hairline ledger, and live shader
  stage with responsive controls. Use when composing dashboards, mobile screens, editorial
  monographs or app UI. Skip for pure style tokens (colour, type scale).
---

# Craft: UI Patterns (P1–P15)

General patterns noted while studying current product design ([reference study](../../references/reference-analysis.md)). They are structural principles: apply them with your own brand, content and palette, never to recreate someone else's screen. Working code: [examples/](../../examples/).

Choose the patterns that address the screen’s actual task. A focused view may need just one. Keep labels and state distinctions legible with or without the styling.

| # | Pattern | Use for | Core rule |
| :--- | :--- | :--- | :--- |
| P1 | **Shell-in-shell** | App frames, dashboards | Dark or neutral outer shell, `8–12px` padding, lighter inner canvas. Inner radius = outer − padding |
| P2 | **Tonal cards** | Lists of tasks, courses, plans | One hue family per card (sage, lilac, blush), icon chip in white `75%`. Never a different saturated colour per card |
| P3 | **Dimmed decimals** | Money, metrics | Wrap cents or units in a lighter ink: `$2,317<span class=dim>.62</span>` |
| P4 | **Delta pill** | Trend vs. previous period | `22px` pill, tinted bg + saturated text, arrow glyph, `tabular-nums` |
| P5 | **Segmented meter** | Quota, progress, battery | `8–16` discrete capsules (`radius 6–9px`, `3–4px` gap). Never a thin smooth bar |
| P6 | **Hatched projection** | Forecast, planned, remaining | `repeating-linear-gradient(45deg, …)` hairline fill + inset rim for "not real yet" |
| P7 | **Dissolving hero gradient** | Dashboard top, onboarding | Saturated gradient fades **into the canvas colour** so cards overlap it with `-72px` margin |
| P8 | **Mixed-weight headline** | Screen titles | One sentence: key phrase `700`, rest `400`, optional muted last clause |
| P9 | **Dark pill / chip** | Tooltips, transport, tags | Near-black `#14161B`, white text, `12px` radius (tooltip) or full pill (transport). One per view |
| P10 | **Floating pill nav** | Mobile bottom nav | Detached `64px` dark pill; only the active item expands to icon + label in a white pill |
| P11 | **Round icon button** | Back, menu, search, notify | `44px` circle; black fill for primary, white + hairline for secondary |
| P12 | **Typographic state** | Transcripts, steps, reading | Active text full ink, past and future in the third grey, which still has to reach `4.5:1` (`#646B78` on white). Weight stays constant; colour carries state |
| P13 | **Persistent editorial rail** | Long indexes or manuals where sections need frequent switching | Reserve space for navigation when it saves repeated scrolling. Keep single-product and short project views open. |
| P14 | **Expandable hairline ledger** | Specs, archives, press logs | Full-width `1px` hairline rows (`strong + summary + mono tag`), top 4–5 visible by default with an `aria-expanded` toggle |
| P15 | **Interactive shader** | Products, places, visual studies | Fit the canvas to the subject. Tie its uniforms to a visible choice. Test the same action on the [fallback](../craft-webgl/SKILL.md). |

## Snippets

```css
/* P1 shell-in-shell */
.shell  { background:#0E1014; border-radius:36px; padding:10px; }
.canvas { background:#F3F5F9; border-radius:26px; }          /* 36 − 10 */

/* P3 dimmed decimals + P4 delta pill */
.dim { color:#646B78; }                                   /* the third grey: lighter than this fails 4.5:1 */
.pill { height:22px; padding:0 8px; border-radius:999px; font:600 12px system-ui; font-variant-numeric:tabular-nums; }
.pill.up { background:#DDF3EA; color:#0B6B49; }            /* 5.6:1; the brighter #0F8A5F is only 3.75:1 */

/* P5 segmented meter */
.seg   { display:grid; grid-template-columns:repeat(14,1fr); gap:4px; }
.seg i { height:22px; border-radius:6px; background:rgba(0,0,0,.09); }
.seg i.on { background:#2B50FF; }

/* P6 hatched projection */
.proj { background:repeating-linear-gradient(45deg,#C9D0DC 0 2px,transparent 2px 6px); box-shadow:inset 0 0 0 1px #C9D0DC; }

/* P7 dissolving hero */
.hero { background:linear-gradient(180deg,#2B50FF 0%,#6F86FF 40%,#C9D3FF 72%,var(--canvas) 100%); padding-bottom:120px; }
.grid { margin-top:-76px; }

/* P10 floating pill nav: only the active item shows its label */
.dock button[aria-current] { background:#fff; color:#0E1014; padding:0 18px; }
.dock button:not([aria-current]) .lbl { display:none; }

/* P12 typographic state */
.line p { color:#646B78; transition:color 260ms cubic-bezier(.2,.8,.2,1); }   /* past and future */
.line.active p { color:#0E1014; }
```

## Misuse

| Mistake | Fix |
| :--- | :--- |
| P2 with five unrelated hues | One family per screen, max three tints, plus ink |
| P5 on a value that needs precision | Show the number beside the meter; the meter is a glance, not a readout |
| P7 gradient behind body text | Gradient only behind the greeting and one summary; body content sits on the canvas |
| P10 labels on every tab | Active-only labels; add `aria-label` to the rest |
| P12 changing weight for state | Weight shifts reflow lines; change colour only |
