# UI mistakes: how they look, why they happen, how to fix them

`scripts/audit_page.mjs` prints a rule name and a one-line fix for everything it finds. Look a rule up here when the one-liner is not enough, or walk through the tables by hand when no browser is available (see [the end](#without-a-browser)).

Fix the cause, not the spot. A grey that fails on one label is a token that fails everywhere; a button that wraps at 768px is a row that has no plan for running out of space.

## It is broken

| Rule | What people notice | Usual cause | Fix |
| :--- | :--- | :--- | :--- |
| `blank-page` | An empty screen | A script threw before the first render | Read the `console-error` next to it; guard the data; add an error boundary |
| `console-error`, `click-error` | A part is missing, or a press does nothing | A missing element, undefined data, a renamed function | Fix the handler, then press the control again |
| `request-failed`, `img-broken` | Holes where pictures should be | A wrong path, a hotlinked photo that has gone | Ship the file with the project; check the path from the built page |
| `hidden-content` | A blank stretch | A reveal animation that never fires: another class name, a threshold a tall block cannot reach | Visible by default; add the hidden state from the script that will remove it |
| `no-scroll` | The page stops at the first screen | `overflow: hidden` left on `body` by a loader or modal | Remove it, or scroll an inner container |
| `covered-text`, `covered-control`, `control-overlap` | Text or a button lies under something | Absolute positioning, negative margins, a decorative layer that takes the clicks | Put both in the flow; `pointer-events: none` on decoration |
| `text-collision`, `text-spill`, `clipped-text` | Words run into each other or out of their card | Fixed heights, grid columns that cannot shrink, `white-space: nowrap` on long text | `min-height`, `minmax(0, 1fr)`, `min-width: 0`, `overflow-wrap: anywhere` |
| `empty-band` | Nothing for most of a screen | A leftover spacer, a fixed height, content that did not render | Remove it, or find out why the section is empty |
| `layout-shift` | Things jump while loading | Images and fonts without reserved space | `width` and `height` or `aspect-ratio`; skeletons of the final size |
| `icon-font`, `font-not-loaded`, `font-fallback` | "arrow_forward" in plain letters, or a different typeface | The font failed, or has no letters for this language | Inline SVG icons; a family that covers the script ([typography](../skills/craft-typography/SKILL.md)) |

## It cannot be read

| Rule | What people notice | Usual cause | Fix |
| :--- | :--- | :--- | :--- |
| `contrast`, `dark-contrast` | Pale grey text, text lost on a photo or a gradient | A third grey that was never measured; white text on the bright end of a gradient | Take the colour from the report; darken the gradient or lay a scrim under the text |
| `hover-contrast` | The label vanishes under the pointer | `:hover` changes the fill or the text, not both; a nav rule that also hits the button | Set both in the same rule |
| `placeholder-contrast`, `icon-contrast` | A faint hint, a ghost icon | Default placeholder grey, icons drawn in the border colour | 4.5:1 for placeholders, 3:1 for icons that act alone |
| `tiny-text`, `svg-text`, `body-size` | Squinting | 9px labels; chart text that shrinks with its viewBox | 12px at least, 15–17px body on phones; draw chart labels in HTML |
| `hierarchy`, `scale`, `weights`, `families` | Everything has the same voice | Sizes chosen one by one | A scale of 5–7 steps, two weights, a lead about 3× the body. A photo or a scene that fills a fifth of the first screen can lead too |
| `measure`, `leading`, `heading-leading` | Lines too long, too tight or too loose | Unbounded paragraphs; body line height inherited by headings | `65ch`; 1.4–1.6 for text, 1.05–1.15 for large headings |
| `centered-text`, `heading-orphan` | Ragged paragraphs, one word alone on a line | Centring by habit; no wrapping rule | Left-align from four lines up; `text-wrap: balance` |
| `wrapped-label`, `broken-word`, `truncated` | "Book a / demo", "Accessi-bility", "Saturday time…" | A row with no room and no plan | `white-space: nowrap` on labels and `flex-wrap` on the row; shorter words |
| `text-spacing` | Lines disappear for people who widen text spacing | Fixed heights around text | `min-height` |

## It does not respond

| Rule | What people notice | Usual cause | Fix |
| :--- | :--- | :--- | :--- |
| `dead-control` | They press and nothing happens | The mockup was finished, the behaviour was not | Wire it up, or remove it. Not ready yet: disabled, with the reason next to it |
| `empty-tab` | The tab lights up, the screen stays the same | Only the highlight was written | Show the section the tab names, or take the tab out until it exists |
| `no-hover`, `disabled-look`, `slow-feedback` | They cannot tell what is live | States were never drawn | Hover shifts the fill, press scales to 0.97, disabled is flat grey; 120–200ms |
| `focus-visible`, `hidden-focus`, `focus-covered`, `keyboard` | Keyboard users lose their place | `outline: none`; closed drawers that still take focus; sticky headers | A `:focus-visible` ring; `visibility: hidden` or `inert` when closed; `scroll-padding` |
| `click-only`, `nested-interactive`, `no-name`, `duplicate-id` | Screen readers and keyboards miss controls | A clickable `div`, a button inside a link, an icon with no label, a copied id | `button` or `a href`; siblings instead of nesting; `aria-label`; unique ids |
| `popup-cut`, `popup-escape`, `popup-focus` | A menu is cut in half or will not go away | `overflow: hidden` on a parent; hand-made layers | `popover` or `<dialog>`: top layer, Escape and focus come free |
| `form-silent`, `form-accepts-empty` | Sending an empty form does nothing, or says thanks | No validation, or only the happy path | Say what is missing next to the field, `aria-invalid`, move focus there |
| `native-dialog` | A grey browser box | `alert()` as a placeholder | A message in the page |
| `hover-only` | Touch users never see the action | Actions shown on `:hover` | Always visible, hidden only inside `@media (hover: hover)` |
| `target-size`, `input-zoom` | Wrong taps; the page zooms in on a field | 20px icons without padding; fields under 16px | 44px hit area, from padding or a `::after` with a negative inset; 16px in fields on phones |

## It is crooked

| Rule | What people notice | Usual cause | Fix |
| :--- | :--- | :--- | :--- |
| `edge-drift`, `edge-tight` | Sections almost line up; text touches the screen edge | Several containers with their own padding | One container for every section; 16–20px at the sides on phones |
| `uneven-gaps`, `uneven-row`, `ragged-actions` | A list with a hiccup, cards of different heights, buttons at different heights | Margins on children; `align-items: start` | `gap` on the parent, stretch the row, `margin-top: auto` on the button |
| `uneven-controls`, `uneven-baseline`, `off-center` | A field taller than its button; a price that floats above its label; a label that sits low | Padding instead of a height token; an emoji or icon that pushes the line; stray line height | One control height; `align-items: baseline` for text rows; `inline-flex` with both axes centred in buttons |
| `tight-padding`, `radii`, `radius-nesting`, `grid` | Cramped cards, corners that do not match | Values typed by hand | Padding 16–28px; shell, card, inner = card − padding, pill |
| `competing-actions`, `no-action`, `accents` | No idea where to start | Every button is primary, or none is on the first screen | One filled button per view, the rest tonal or text; one accent |

## It falls apart at another size

| Rule | What people notice | Usual cause | Fix |
| :--- | :--- | :--- | :--- |
| `overflow`, `cut-off` | The page slides sideways, or its right edge is missing | A fixed width, a row that cannot wrap, `overflow-x: hidden` as a cure | Find the widest child; wrap or shrink it. Check the widths between phone and desktop, that is where it breaks |
| `nav-lost` | No menu on the phone | `display: none` without a replacement | A menu button with `aria-expanded`, or a bottom bar |
| `fixed-covers`, `fixed-tall`, `anchor-hidden` | The last line sits behind the dock; a jump link lands under the header | Fixed bars take no room in the page | Padding equal to the bar plus `env(safe-area-inset-bottom)`; `scroll-margin-top` |
| `viewport-meta`, `zoom-disabled` | A tiny desktop page on the phone; pinching does nothing | A missing or copied meta tag | `width=device-width, initial-scale=1` and nothing else |

## It says the wrong thing

| Rule | What people notice | Usual cause | Fix |
| :--- | :--- | :--- | :--- |
| `broken-value` | "undefined", "$NaN" | Missing data printed as text | An empty or loading state |
| `lorem`, `placeholder-text`, `fake-content`, `placeholder-image` | "Card title", John Doe, a grey box | Template left in | Real words, names, times and pictures for this product |
| `page-title`, `stale-year`, `missing-anchor`, `dead-links` | "Vite + React" in the tab; last year in the footer; links that go nowhere | Nobody looked | Fix or remove |
| `mixed-language`, `lang-mismatch`, `lang` | "Submit" in a Russian form | English defaults | Translate; set `lang` |
| `h1`, `heading-skip`, `landmark`, `img-alt` | Nothing on screen; screen readers get lost | Headings chosen by size | One `h1`, levels in order, `<main>`, alt text that says what is shown |

## It looks generated, or will not sit still

| Rule | What people notice | Usual cause | Fix |
| :--- | :--- | :--- | :--- |
| `tell-gradient`, `tell-gradient-text`, `tell-card-row`, `tell-uppercase-labels`, `tell-emoji`, `tell-copy`, `tell-cta`, `default-font` | "An AI made this" | The first idea of every generator | [Template pitfalls](../skills/anti-ai-slop/SKILL.md) |
| `no-imagery`, `img-soft`, `img-stretched` | Flat, blurry or squashed pictures | Icons instead of the product; small files; width and height both forced | A real picture at 2×; `object-fit: cover` |
| `loop`, `reduced-motion` | Something keeps moving | Infinite animations; a media query that forgets an element | Settle once; stop every loop under `prefers-reduced-motion` |
| `unmeasured` | (nothing) | Iframes and web components are closed to the audit | Open the frame on its own; look at the components yourself |

## What no script can see

Look for these in the screenshots. Name the place when you find one.

- **The wrong thing is loudest.** Squint: the first shape you see should be the reason people came.
- **Pictures that lie.** The photo shows another product, a cut-off face, a hand with six fingers, a chart whose bars do not match its numbers.
- **Numbers that disagree.** The total is not the sum, 3 of 5 done but the bar is half full, a date that falls on another weekday.
- **Icons from different families.** Mixed stroke widths, filled next to outlined, a metaphor nobody knows.
- **Two things that look alike and act differently,** or the same action drawn in two ways.
- **Controls that only pretend.** A filter that lights up and filters nothing, a category that lists other things, a count that does not match the list.
- **A page that jumps.** Press every tab and look at the whole screen, not only at the part that was meant to change.
- **Pictures of a screen.** Text inside `role="img"` is not measured: read the mockups yourself.
- **States that were never drawn.** One item, a thousand items, a very long name, no result, no network.
- **A flow with a hole.** After the last step people do not know what happened or how to go back.

## Without a browser

No Chrome and no browser tool? Say so in your report, and check what can be read from the code:

1. Run `python3 scripts/audit_design_craft.py <path> --strict`.
2. Compute contrast for every pair of text and background tokens, hover and dark theme included.
3. Search for `outline: none`, `overflow-x: hidden`, fixed `height` around text, `onClick` on `div`, `href="#"`, empty handlers, `maximum-scale`.
4. Walk through each layout at 390, 768 and 1440px and name what wraps, shrinks or hides.
5. For every control write down what it does, what it looks like in each state, and what happens when it fails.
