---
name: anti-ai-slop
description: >-
  Identify generic visual and content patterns in a UI, then make the screen
  specific to its product and task. Use when choosing a visual direction or
  reviewing a layout that feels interchangeable.
---

# Common Template Pitfalls

Use the [design lock](../../SKILL.md) to decide what leads, what the product sounds like, and which details serve the main task. The pairs below are diagnostic examples. Apply the changes that improve the actual interface and preserve established brand choices.

## Visual directions

Choose one of the ten looks in [visual directions](../visual-directions/SKILL.md) and finish it with [polish](../craft-polish/SKILL.md). Test the structure and content before bringing over the palette or typography.

## 1. Sameness is the biggest tell

A person who sees three of your designs should not be able to tell they came from the same generator.

| Same every time (Kill) | Varied on purpose (Replace) |
| :--- | :--- |
| Grey `#F3F5F9` canvas, `#2B50FF` blue, Onest, on every product | The direction, accent and font chosen from the domain and mood ([visual directions](../visual-directions/SKILL.md)) |
| Uppercase tracked mono micro-labels on every card | Sentence-case `12–13px` labels in the third grey |
| A hand-drawn underline, sprout or squiggle as the "signature" | A signature from the domain: a tide curve, an anchored chip on the 3D subject, a ticket crossing the colour block |
| Same hero: headline left, card right | Compositions H1–H6 and D1–D3 from [polish](../craft-polish/SKILL.md), varied between projects |
| Flat white boxes with small text | Big numbers with small units, a tinted or dark card for the focal item, real imagery with one overlap |

## 2. The 12 AI-Slop Tells (`Kill -> Replace`)

| # | AI-Slop Tell (Kill) | Award-Caliber Replacement (Prescribe) |
| :--- | :--- | :--- |
| 1 | Purple/indigo-to-pink/cyan SaaS gradients | A direction's own canvas + one accent object; a single-hue tonal gradient on one hero card (Dark Pop) or a soft sky field (Airy Glass) |
| 2 | 3 identical `rounded-xl` cards under hero | Asymmetric `7/5` split, open-stage negative space, or hairline ledger rows |
| 3 | Unstyled `Inter` / Arial at `0em` tracking | One well-set family chosen for the product (Onest, Manrope, Inter Tight, Golos, Rubik…), tracking tuned per size; mono only for code |
| 4 | `backdrop-filter: blur()` on cards over photos | Opaque cards over photos; glass only over a soft colour field (Airy Glass) |
| 5 | Buzzwords (*"Supercharge"*, *"Next-Gen"*, *"Seamless"*) | Concrete domain outcomes and `tabular-nums` numbers (`18 ms`, `240 KM`, `$67,289`) |
| 6 | Decorative `animate-pulse` on live badges | Static crisp status pill or single intentional hover/scroll micro-beat |
| 7 | Raw emojis inside `<button>` / `<nav>` | Monochrome vector icons (`1.5–2px` round stroke) matching adjacent font weight |
| 8 | Heavy `shadow-xl` on white cards | `0 0 0 1px rgba(0,0,0,0.06), 0 8px 24px rgba(0,0,0,0.05)` |
| 9 | Equal radius on parent card and child pill | Concentric math: `R_inner = max(0, R_outer - padding)` |
| 10 | `"Are you sure? Yes / No"` alerts | Specific verb confirmation: `"Delete Staging Cluster?"` -> `[Cancel]` `[Delete]` |
| 11 | Every card scales/bounces on hover | Quiet surfaces; reserve motion for interactive controls and 1 focal beat |
| 12 | Blank void on `0` items | Quiet icon + 3-word heading + 1-line guidance + single primary CTA |

---

## 3. Human Tells (make it look authored, not generated)

Generators average; people decide. Add evidence of decisions.

| Generated looks like | Authored looks like |
| :--- | :--- |
| Round or famous numbers (`12,345`, `$99`, `+25%`) | Odd, plausible numbers with cents and context (`$1,086.40`, `+3.7% vs. Oct`) |
| "John Doe", "Acme", "Lorem ipsum" | Specific names, places, times (`Nadia R.`, `Cinder Coffee`, `08:40`) |
| Everything centred and symmetrical | Deliberate asymmetry: `7/5` split, a cropped image, text aligned to the content it explains |
| Every heading the same weight | One heading with a weight change inside the sentence |
| Icons in identical tinted squares | Icons only where they replace words; elsewhere, words |
| Same `12px` radius on everything | A radius system: shell, card, inner, pill |
| Five accent colours | One accent, used once per view |
| A signature mark that could belong anywhere (doodle, squiggle, sticker, sparkle) | An annotation, detail, or interaction that belongs to the domain: a tide chart for a surf school, a timecode for video |
| Generic CTAs ("Get Started", "Learn More") | Verbs about the task ("Move money", "Water now", "Add to tasks") |
| Every card animates on hover | Hover changes colour; one signature motion per page |

---

## 4. Cheap Imitations of Expressive Effects (`Kill -> Replace`)

Water, glass, 3D, big motion and bold colour are not the problem. Sites like festival and launch pages use all of them and look extraordinary. What reads as generated is the **cheap stand-in**: a CSS trick that imitates an effect without the craft, pasted onto any product. Decide first whether the brief wants a **calm** page or an **immersive** one, then either leave effects out or build them properly.

| Cheap stand-in (Kill) | Crafted version (Replace) |
| :--- | :--- |
| Noise, grain or "glint" overlays animated with `background-position` | A real shader (WebGL/canvas) where light, ripples and reflections respond to the scene and the pointer |
| SVG sine-wave dividers sliding sideways between sections | Water that is an actual surface in the scene, or a straight edge |
| A frosted card dropped over a hero photo with `backdrop-filter` | Glass or chrome as real 3D material with refraction and highlights, or information on a solid surface |
| Ken Burns zoom and parallax on a stock photo | A scene that reacts: the headline reflected in the water, the camera tilting with the pointer |
| Headline words fading up one by one, every section fading in on scroll | One choreographed transition per section that carries meaning: cards stacking over each other, a scene changing time of day |
| One italic serif word inside a sans headline | A display face with real character used at full scale (ultra-condensed, wide, or a custom wordmark) |
| Hand-drawn squiggles, stickers, sparkles | Domain detail: tide times, coordinates, coach names, a real map; or a custom illustration set used consistently across the product |
| Decorative sine lines and sparklines | Charts drawn only from real data |
| "Today at …" widget with uppercase micro-labels and a glowing status pill | A sentence with units, or the data built into the scene |
| Status dots, cursor spotlights, gradient borders | Plain labelled state |
| Selection that fills with liquid or bounces | A clear selected state |

**Compare two renders.** Cover the wordmarks and blur the small text. Look for an identical outline, such as a sidebar, a central floating object and a bottom status strip on unrelated sites. Change where the main task happens. For an instrument, put sound controls on the instrument. For a landscape, leave the horizon clear and let the visitor choose a time. Compare the second interaction as well as the first frame.

**Swap test.** If an effect would fit a dentist, a bank and a surf school unchanged, it is decoration. A crafted effect only makes sense for this product: the surf school's own headline reflected in its own sea.

**Immersive checklist.** Real rendering (WebGL, canvas or video, not CSS overlays); one idea that ties the effect to the content; a static fallback without WebGL; `prefers-reduced-motion` freezes the scene; text stays real HTML for accessibility; the booking or main task is still one scroll away and works without the effect.
