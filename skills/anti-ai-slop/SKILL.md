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

See the [direction study](../../references/award-patterns-and-directions.md) for visual starting points. Test the structure and content before bringing over the palette or typography.

## 2. The 12 AI-Slop Tells (`Kill -> Replace`)

| # | AI-Slop Tell (Kill) | Award-Caliber Replacement (Prescribe) |
| :--- | :--- | :--- |
| 1 | Purple/indigo-to-pink/cyan SaaS gradients | Neutral `#F4EFE6`/`#F8F9FA`/`#0C0E12` canvas + 1 crisp accent (`#1B56FF`, `#C4FF00`, `#9A3412`) |
| 2 | 3 identical `rounded-xl` cards under hero | Asymmetric `7/5` split, open-stage negative space, or hairline ledger rows |
| 3 | Unstyled `Inter` / Arial at `0em` tracking | One well-set family chosen for the product, tracking tuned per size; mono only for real identifiers |
| 4 | `backdrop-filter: blur()` on content cards | `1px #EAECF0` / `#1F222A` hairline rims on opaque cards; blur strictly on floating chrome |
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

## 4. Generated Materials and Effects (`Kill -> Replace`)

These read as "made by a model" even on a tasteful palette. They are decoration that could be pasted onto any product. Do not use them unless the user asks for that exact effect.

| Generated material (Kill) | Authored replacement |
| :--- | :--- |
| Glassmorphism cards floating over a hero photo | Put the information on a solid surface beside or below the photo |
| Liquid-glass pills, specular rims, layered `backdrop-filter` | Solid header; if it must float, an opaque surface with a hairline |
| Animated SVG wave, blob or curve section dividers | Straight edges; let a photo crop or a rule line end the section |
| Noise, grain, glints, shimmer or aurora overlays | The photo as shot, cropped so text has a calm area, or text off the photo |
| Dark gradient scrims over photos so white text fits | Text on paper next to the image; or choose a frame with natural dark space |
| Parallax, scroll-linked zoom, Ken Burns drift on hero images | A still image; motion only when state changes |
| Headline split into words or lines that rise on load | Text present on first paint |
| Staggered fade-up of every section on scroll | Content visible; animate only what the user just changed |
| Hand-drawn squiggles, doodles, stickers as "human touch" | Specific content: real place names, times, captions, consequences |
| One italic serif word inside a grotesque headline | One family, emphasis by size, weight or placement |
| Decorative sine lines, sparklines or charts not drawn from data | Draw a chart only from real values the user needs |
| "Today at …" stat widgets with uppercase micro-labels and a status pill | A sentence with units, or a real table |
| Status dots, glowing pills, gradient borders, cursor spotlights | Plain labelled text; colour only for state |
| Selection that morphs, fills with liquid or bounces | A clear selected state: filled, checked, labelled |
| Marquees of testimonials or prompts | A short, still list |

**Swap test.** Imagine the same page for a dentist, a bank and a surf school. Any effect that would survive the swap unchanged is decoration; remove it. Keep what only makes sense for this product, such as the tide chart that decides when a surf lesson runs.

**Signature from content.** Find the one piece of domain information that decides the user's choice and give it the best design on the page. That is the product's identity, not an effect layered on top.
