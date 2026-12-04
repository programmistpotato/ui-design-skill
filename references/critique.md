# Critique: measure, look, score, fix

A design review that ends with numbers you can trust. Machines measure what can be measured. Eyes judge what cannot. Neither one is allowed to overrule the other.

## 1. Measure the rendered page

```bash
node scripts/audit_page.mjs http://localhost:5173/ shots          # or a file path
```

It loads the page in headless Chrome at desktop 1440×900 and phone 390×844@2x. It scrolls the whole page so reveals fire, then writes `shots/audit.md`, `audit.json`, `desktop.png`, `mobile.png` and `*-annotated.png`. In the annotated images every finding is boxed and numbered on the page.

| Area | What is measured |
| :--- | :--- |
| Accessibility | Contrast of every text run against what is really painted behind it: stacked layers, pseudo-element overlays, and linear gradients sampled at the text. Also tap targets (24px minimum, 44px recommended), accessible names, alt text, one `h1`, heading order, `lang` and `<main>`. |
| States | Tab through the page and check that every stop shows a visible focus change. |
| Type | Number of families, sizes and weights. Lead-to-body ratio. Body size on phones. Characters per line and line height in running text. Fonts that were declared but never loaded. |
| Colour | Saturated hue families competing for attention. |
| Space | Share of spacing values on a 4px grid. |
| Imagery | Share of the first view that is photo, 3D or video. Broken or soft (upscaled) images. |
| Detail | Lorem ipsum, placeholder names, generic CTAs repeated, links to `#`. |
| Motion | Endless loops, motion without a `prefers-reduced-motion` check, slow press feedback. |
| Distinct | Template tells: a blue-to-purple hero gradient, gradient text, emoji as icons, rows of identical icon-heading-text cards, many uppercase labels, hype words. |
| Robustness | Sideways scroll on phones, text that runs out of its card, text that is clipped or overlaps other text, console errors, failed requests, layout shift. |

Text over photos, video or WebGL is counted but not scored. Check it by eye in the screenshots.

## 2. Look before you read the report

Open `desktop.png` and `mobile.png` before reading `audit.md`, and write three lines:

1. **First thing seen.** Is it what the product most needs people to see?
2. **What it is.** Could a stranger tell the product and the audience in five seconds?
3. **Next step.** Is the primary action obvious, and is there only one?

Then put the shot next to the chosen direction in the [gallery](../examples/directions.html) or the user's reference. Name what the reference has and ours lacks: type contrast, an overlap, real imagery, a tinted tile, generous space.

## 3. Score with anchors

Score each line from 1 to 5. Use the anchors, not the mood of the moment.

| | 1 | 3 | 5 |
| :--- | :--- | :--- | :--- |
| **Focus** | Several things shout | One thing leads, but another competes | One focal point, obvious in a squint |
| **Hierarchy** | Everything is the same size and weight | Headline, body and meta differ, but labels and values blur | Reading order is obvious, and numbers dominate their units |
| **Type** | Default stack, many sizes | Decent face, scale a little loose | Two weights, a lead about 3× the body, comfortable measure |
| **Colour** | Many accents or a stock gradient | One accent, but greys and tints are arbitrary | One accent object per view, a calm and deliberate rest |
| **Space** | Cramped or random gaps | Mostly even, some collisions | Rhythm: inside a card < between cards < between sections |
| **Imagery and depth** | Icons stand in for the product | A real visual, but flat | Real photo, 3D or devices, one deliberate overlap |
| **Detail** | Placeholder content | Real copy, bare numbers | Deltas, units, avatars, times and states all real |
| **States** | No focus, hover or empty state | Hover and focus exist but are generic | Focus, empty, error and loading are designed and on-brand |
| **Motion** | None, or it loops and bounces | Basic fades | One arrival, numbers count, a sliding indicator; respects reduced motion |
| **Distinct** | Could be any template | A direction is visible, but the signature is weak | Recognisably this product; not the last project re-skinned |

### Caps from measurements

A measured problem caps the matching score, whatever the eye says:

| Finding in `audit.md` | Caps |
| :--- | :--- |
| Any contrast FAIL | Colour ≤ 3 |
| `focus-visible` FAIL, or no accessible name | States ≤ 2 |
| `overflow`, `text-spill`, `text-collision` or `clipped-text` | Space ≤ 3 |
| `hierarchy` WARN | Hierarchy ≤ 3 |
| `families`, `scale`, `measure` or `leading` WARN | Type ≤ 4 (≤ 3 with two or more) |
| `accents` WARN | Colour ≤ 3 |
| Any `tell-*` | Distinct ≤ 3 (≤ 2 with two or more) |
| `loop` or `reduced-motion` | Motion ≤ 3 |
| `lorem`, `fake-content` or `tell-cta` | Detail ≤ 2 |
| `img-broken`, `console-error` or `request-failed` | Detail ≤ 2 |
| `no-imagery`, on a page that is not deliberately typographic | Imagery ≤ 3 |

A 5 also needs evidence: name the element that earns it.

## 4. Fix, then measure again

1. Fix every FAIL first. A page with a FAIL is not finished, however good it looks.
2. Then fix the two lowest scores. Make specific changes: selector, value and reason.
3. Run again against the previous report:

```bash
node scripts/audit_page.mjs http://localhost:5173/ shots --baseline shots/audit.json
```

The report shows each score before and after, plus findings resolved and findings new. Stop after the second pass unless a FAIL remains.

**Done means:** no FAIL, no score below 4, and at least 40 of 50.

## 5. Report

```
Verdict: one line a designer would say out loud.
First look: focus / what it is / next step.
Scores: Focus 4 · Hierarchy 4 · Type 5 · Colour 4 · Space 4 · Imagery 3 · Detail 5 · States 4 · Motion 4 · Distinct 3 = 40/50
Caps applied: Distinct ≤ 3 (tell-uppercase-labels).
Fixed: ... (before → after scores)
Left: what could not be verified (text over WebGL, real data, slow network).
```

## Notes

- **Measurements are floors, not taste.** A page can pass every check and still look generic; that is what Focus and Distinct are for.
- **Contrast follows WCAG 2.2 AA:** 4.5:1 for text, 3:1 for text from 24px, or from 18.66px bold. Large display lines in a light weight still need 3:1.
- **Gradients.** A linear gradient is sampled exactly under the text. Radial and conic gradients report the worst stop as a WARN, so check those by eye.
- **Interactive state.** Open menus, dialogs and errors before you run the audit if you want them measured, for example through a URL parameter or a story page.
