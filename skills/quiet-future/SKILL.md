---
name: quiet-future
description: >-
  The suite's default visual direction: Apple's clarity and restraint plus the
  confident, friendly modernism of digital-first retail brands. Cool light
  canvas, one ultramarine accent, tight medium-weight display type, large soft
  radii, pill controls, one hand-drawn detail. Use when the user wants something
  simple, light, futuristic, minimal or clear, or gives no style at all.
---

# Direction: Quiet Future

Simple enough to understand in three seconds, precise enough to feel new, human enough that nobody suspects a generator.

## Tokens

```css
:root {
  --canvas: #F3F5F9;  --surface: #FFFFFF;  --tint: #E9EEFF;   --rim: #E3E7EE;
  --ink: #0E1014;     --ink-2: #5D6472;    --ink-3: #A2A8B4;
  --accent: #2B50FF;  --accent-ink: #FFFFFF;                    /* one accent, used sparingly */
  --good: #0F8A5F;    --bad: #D33A2C;
  --r-shell: 36px; --r-card: 28px; --r-inner: 16px; --r-pill: 999px;
  --ease: cubic-bezier(0.32, 0.72, 0, 1);                       /* sheet-like spring feel */
  --font: "Onest", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;   /* web font: same look on every OS */
  --mono: "JetBrains Mono", ui-monospace, "SF Mono", Menlo, monospace;
  --serif: "Instrument Serif", Georgia, serif;                                        /* one italic accent word, optional */
}
```

## Type

| Role | Size | Weight | Tracking | Leading |
| :--- | :--- | :--- | :--- | :--- |
| Display | `48–88px` | `500` | `-0.045em` | `0.95` |
| Title | `24–32px` | `500` | `-0.03em` | `1.1` |
| Body | `16–18px` | `400` | `-0.01em` | `1.45` |
| Label | `11–12px` mono, uppercase | `400` | `+0.06em` | `1.3` |

Weight `500` with tight tracking reads confident and light at once; `700` reads loud. Big numbers use `tabular-nums` and dimmed decimals.

Load Onest and JetBrains Mono as web fonts (both support Cyrillic) so the look survives Windows and Android; see [craft-typography](../craft-typography/SKILL.md) §3. One accent word may be set in Instrument Serif italic beside the hand-drawn detail, never more.

## Layout and surfaces

* One focal element per view: a big number, a product, or one headline. Everything else steps back.
* Large radii (`28px` cards, pills for every control); inner radius = outer minus padding.
* White cards on the cool canvas, separated by space; one soft shadow `0 1px 2px rgba(14,16,20,.04), 0 12px 32px rgba(14,16,20,.06)` at most.
* The accent appears in **one** filled object per view (primary button or hero card) plus small state marks.
* Mono micro-labels (`NEXT PICKUP · 08:40`) give the "future" precision; no neon, no glow, no dark-by-default.

## The human detail

Add exactly **one** hand-made element per page: a doodle, a sticker, an underline drawn with an SVG path, a slightly rotated tag. Draw it with a `2.5px` round stroke in the accent, imperfect on purpose. It signals that a person decided something.

## Motion

* `240–420ms` with `--ease`; things arrive from `translateY(8px)` and `opacity: 0`, never from `scale(0)`.
* One signature beat per page (a number counting, a line sharpening, a tab expanding). Hover effects change colour, not size.
* Respect `prefers-reduced-motion` and `prefers-reduced-transparency`.

## Check before shipping

- [ ] Can a first-time user say what this screen is for in three seconds?
- [ ] Is there exactly one filled accent object?
- [ ] Are there at most three text sizes outside the display?
- [ ] Is there one human-made detail, and only one?
- [ ] Would it still work in greyscale?

Working examples: [examples/](../../examples/).
