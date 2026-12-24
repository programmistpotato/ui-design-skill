# Critique: measure, look, score, fix

A design review that ends with numbers you can trust. Machines measure what can be measured. Eyes judge what cannot. Neither one is allowed to overrule the other.

## 1. Measure the rendered page

Run the [self-check](../SKILL.md#self-check) and fix what it finds first. A score for a page with broken parts is a waste of time.

```bash
node "<skill>/scripts/audit_page.mjs" http://localhost:5173/ shots --strict          # or a file path
```

It opens the page in headless Chrome and writes `shots/audit.md`, `audit.json` and pictures: the first view (`desktop.png`, `mobile.png`), the whole page with every finding boxed and numbered (`*-annotated.png`), a tablet view, the dark theme, and each menu or dialog it managed to open.

| Pass | What happens | What it finds |
| :--- | :--- | :--- |
| Two full views | Desktop 1440×900 and phone 390×844@2x, scrolled to the end, panels included | Contrast of every line against what is painted behind it: layers, overlays, gradients, and photos, video or canvas pixel by pixel. Type scale, measure, wrapping, spacing, alignment, corners, covered and hidden content, names, copy, imagery, template tells |
| Hands | The pointer rests on every kind of button; Tab walks through the page | Missing hover, labels that vanish on hover, invisible or hidden focus, disabled buttons that look alive |
| Eight more widths | 320, 480, 640 (1280 at 200% zoom), 768, 900, 1024, 1200, 1920, and a phone held sideways | Sideways scroll, cut and overlapping content, broken labels, a menu that disappears |
| Clicks | Buttons, tabs and menus are pressed, forms are sent empty | Dead buttons, script errors, menus that are cut off or ignore Escape, lost focus, silent forms |
| Preferences | The page is loaded again with reduced motion, and in dark if it has a dark theme | Loops that keep running, content that never appears, dark contrast |

Clicking happens on local addresses only, and requests that could change data are blocked meanwhile. Use `--no-click` to switch it off and `--click` to allow it on a staging address.

## 2. Look before you read the report

Open `desktop.png` and `mobile.png` before you read `audit.md`, and write three lines:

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

A measured problem caps the matching score, whatever the eye says. The report prints the caps for this page ("Caps for the critique: Colour ≤ 3 (contrast)"); apply them as they are. In short:

| Finding | Caps |
| :--- | :--- |
| Any contrast failure: text, placeholder, icon, hover, dark | Colour ≤ 3 |
| `focus-visible`, `no-name`, `click-only`, `click-error`, `covered-control` | States ≤ 2 |
| `dead-control`, `empty-tab`, `popup-cut`, `popup-escape`, `form-silent`, `nav-lost`, `hover-only` | States ≤ 3 |
| `overflow`, `cut-off`, `covered-text`, `fixed-covers` | Space ≤ 2 |
| `text-spill`, `text-collision`, `clipped-text`, `empty-band` | Space ≤ 3 |
| Alignment: `edge-drift`, `uneven-gaps`, `ragged-actions`, `off-center` and the like | Space ≤ 4, or ≤ 3 with two or more |
| `hierarchy` | Hierarchy ≤ 3 |
| Type: `scale`, `measure`, `wrapped-label`, `tiny-text` and the like | Type ≤ 4, or ≤ 3 with two or more |
| `competing-actions` | Focus ≤ 3 |
| `accents` | Colour ≤ 3 |
| Any `tell-*` | Distinct ≤ 3, or ≤ 2 with two or more |
| `loop`, `reduced-motion` | Motion ≤ 3 |
| `broken-value`, `placeholder-text`, `lorem`, `fake-content`, `tell-cta`, `console-error` | Detail ≤ 2 |
| `img-broken`, `placeholder-image` | Imagery ≤ 2 |
| `no-imagery`, on a page that is not deliberately typographic | Imagery ≤ 3 |

A 5 also needs evidence: name the element that earns it.

## 4. Fix, then measure again

1. Fix every FAIL first, at its cause ([UI mistakes](./ui-errors.md)). A page with a FAIL is not finished, however good it looks.
2. Then fix the two lowest scores. Make specific changes: selector, value and reason.
3. Run again against the previous report:

```bash
node "<skill>/scripts/audit_page.mjs" http://localhost:5173/ shots --strict --baseline shots/audit.json
```

The report shows each score before and after, plus findings resolved and findings new. Stop when no FAIL is left and nothing new has appeared.

**Done means:** no FAIL, no score below 4, and at least 40 of 50.

## 5. Report

```
Verdict: one line a designer would say out loud.
First look: focus / what it is / next step.
Scores: Focus 4 · Hierarchy 4 · Type 5 · Colour 4 · Space 4 · Imagery 3 · Detail 5 · States 4 · Motion 4 · Distinct 3 = 40/50
Caps applied: Distinct ≤ 3 (tell-uppercase-labels).
Fixed: ... (before → after scores)
Left: warnings that stay and why; what could not be verified (real data, a slow network, screens behind a login).
```

## Notes

- **Measurements are floors, not taste.** A page can pass every check and still look generic; that is what Focus and Distinct are for.
- **Contrast follows WCAG 2.2 AA:** 4.5:1 for text, 3:1 for text from 24px, or from 18.66px bold. Large display lines in a light weight still need 3:1.
- **Gradients.** A linear gradient is sampled exactly under the text. Radial and conic gradients report the worst stop as a WARN, so check those by eye.
- **States the audit cannot reach.** Errors from a server, a full basket, the third step of a form: open them through a URL parameter, a story page or seeded data, and run the audit on that state.
- **Web components and iframes** are closed to it. The report says so when a page has them.
- **The checker is checked.** `node --test tests/audit.test.mjs` plants more than a hundred mistakes, one per page, and makes sure each is found and its repaired twin is not reported.
