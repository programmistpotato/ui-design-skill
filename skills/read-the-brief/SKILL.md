---
name: read-the-brief
description: >-
  Turns vague design requests ("make it simple", "futuristic", "like Apple",
  "сделай круто", "чтобы не было видно, что это ИИ") into concrete, checkable
  decisions before any code. Use for open-ended UI tasks, especially when
  the request is short, emotional or in another language. Skip when the user
  supplies a full spec or Figma file.
---

# Read the Brief

Translate vague requests into decisions you can verify. Identify the user, their main task, and the most important constraint first. State consequential assumptions and ask only when the missing information would change the flow, deliverable, or scope.

## 1. Default when the brief is thin

For an existing product, start with its components, tokens and conventions. For a new product without a visual direction, choose one with [visual directions](../visual-directions/SKILL.md) from the domain and the mood words, and finish it with [polish](../craft-polish/SKILL.md).

For a new design or a visual redesign, use [reference research](../reference-research/SKILL.md) to turn the brief into a search and evaluate relevant shots. Give the user’s preferred references priority over a default recipe, and extract a spec sheet from them before choosing a direction.

## 2. Word → decision

| They say | They mean | Decide |
| :--- | :--- | :--- |
| simple · просто · clean | Fewer decisions for the user | Make the next step obvious; keep the context needed to complete it |
| light · легко · airy | Easy to scan | Add room between groups, reduce competing emphasis, and retain readable labels and contrast |
| futuristic · футуристично | A precise contemporary feel | Use a deliberate grid, crisp typography, and one transition that communicates a real change |
| minimal · минималистично | A clear hierarchy | Keep the information needed for the task, put supporting details where they are needed, and group related items with space |
| clear · понятно | Obvious outcomes | Use familiar words, verbs on buttons, useful units, and a visible next step |
| like Apple · как у Apple | Clarity, familiarity, and care | Apply [Apple’s design principles](../apple-principles/SKILL.md) within the product’s own identity |
| premium · дорого | Restraint and precision | Refine alignment, type hierarchy, and control feedback. Use consistent spacing across related screens |
| playful · весело | Personality with structure | Give one visual detail or interaction a distinct character and keep important controls familiar |
| 3D · три-д · immersive · wow · как у Apple на странице продукта · three.js | The object or place should be felt, not just seen | [craft-3d-web](../craft-3d-web/SKILL.md): one composed scene with a real model, HDRI light, a grounded shadow, HTML text over it, React + R3F |
| React · на реакте | The stack, not a look | React + TypeScript + Vite (Next.js for routing or SEO), as in [implementation](../../references/implementation.md) |
| beautiful · красиво · как на Dribbble · современно | The polished product-shot look | Open the supplied shots or find examples with [reference research](../reference-research/SKILL.md), pick the best-fitting [direction](../visual-directions/SKILL.md) (not always the same one), and apply every rule in [polish](../craft-polish/SKILL.md): mixed-weight headline, big numbers, rounded cards with one job, real imagery with an overlapping chip |
| boring · однообразно · одинаково · не красиво · скучно | The look is a default | Switch to a different direction or hero composition; do not just recolour. Then run the polish screenshot test |
| modern · current | Current patterns | Use current components, clear states, and responsive layout; add only [patterns](../craft-patterns/SKILL.md) that solve a problem |
| here are references · вот примеры · ссылки на Dribbble | Match this level and feel | Extract a spec sheet from each reference ([visual directions](../visual-directions/SKILL.md) §3), combine their strongest traits, keep content and palette original |
| keep the old look · как раньше | Preserve familiar visual identity | Open the preferred screen or revision, identify the details that define it, and verify those details after the requested changes |
| authored · живо | Specific to this product | Use the product’s vocabulary and show the job it helps people do. See [common template pitfalls](../anti-ai-slop/SKILL.md) |
| make it pop · ярче | More emphasis | Increase the contrast, scale, or spacing of the element that should lead |

## 3. Infer the rest from the product

| Missing | Infer from |
| :--- | :--- |
| Audience | The domain: banking implies trust and numbers; kids imply big type and colour; B2B implies density |
| Platform | Words like "app" (mobile first), "dashboard" (desktop first), "site" (responsive web) |
| Content | Use supplied content and formats; mark any invented examples as fictional |
| Language | Match the user's language in UI copy when the product is clearly local |

## 4. Say what you assumed

Summarize the direction and any assumptions that materially change the result. For a focused edit, keep it to the relevant decision.
