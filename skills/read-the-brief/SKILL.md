---
name: read-the-brief
description: >-
  Turns vague design requests ("make it simple", "futuristic", "like Apple",
  "сделай круто", "чтобы не было видно, что это ИИ") into concrete, checkable
  decisions before any code. Use at the start of every UI task, especially when
  the request is short, emotional or in another language. Skip when the user
  supplies a full spec or Figma file.
---

# Read the Brief

People describe feelings; code needs numbers. Translate every adjective into a decision you can verify, state your assumptions in the `<design-lock>`, and build. **Do not ask a question you can answer with a sensible default.** Ask only when the product itself is unknown.

## 1. Default when the brief is thin

If the user gives no style, use [quiet-future](../quiet-future/SKILL.md): Apple's clarity and restraint, a cool light canvas, one electric accent, large soft radii, tight confident type, one human-made detail.

## 2. Word → decision

| They say | They mean | Decide |
| :--- | :--- | :--- |
| simple · просто · clean | Fewer decisions for the user | One primary action per screen; at most 3 text sizes; remove every element that does not change a decision |
| light · легко · airy | Nothing feels heavy | Light canvas; display weight `500`, not `700`; spacing `1.5×` your instinct; one soft shadow at most |
| futuristic · футуристично | Precise, new, not sci-fi | Tight display tracking (`-0.045em`); mono micro-labels; one luminous accent; precise grid; **no** neon, no glitch, no dark-by-default |
| minimal · минималистично | Calm, not empty | Two colours plus neutrals; one focal element per view; whitespace does the grouping, not borders |
| clear · понятно | No guessing | Text labels beside icons; verbs on buttons; hierarchy survives a squint test; numbers have units |
| like Apple · как у Apple | The principles, not the look | [apple-principles](../apple-principles/SKILL.md); never fake Dynamic Islands, SF Symbols or traffic lights on non-Apple products |
| premium · дорого | Restraint and precision | Fewer colours, bigger type contrast, concentric radii, real content, no badges |
| playful · весело · как Drinkit | Personality, still orderly | One hand-drawn doodle or sticker, big rounded pills, a saturated accent; the grid stays strict |
| modern · современно · как на Dribbble | Current patterns | Pick 4–6 from [craft-patterns](../craft-patterns/SKILL.md) |
| not AI · чтобы не было видно, что это ИИ | Looks authored | Apply every rule in [anti-ai-slop](../anti-ai-slop/SKILL.md) §3, "Human tells" |
| make it pop · ярче | More contrast, not more colour | Increase size and weight contrast of the one key element; leave the rest alone |

## 3. Infer the rest from the product

| Missing | Infer from |
| :--- | :--- |
| Audience | The domain: banking implies trust and numbers; kids imply big type and colour; B2B implies density |
| Platform | Words like "app" (mobile first), "dashboard" (desktop first), "site" (responsive web) |
| Content | Write real, specific content: names, times, prices with odd cents. Never "Lorem", "John Doe", `12,345` |
| Language | Match the user's language in UI copy when the product is clearly local |

## 4. Say what you assumed

Open the reply with one line: the direction chosen and the two or three assumptions that most affect it. Then build. If they disagree, they will say so, and a concrete wrong guess is easier to correct than a question.
