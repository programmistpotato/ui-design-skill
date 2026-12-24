---
name: quiet-future
description: >-
  A calm reading-and-tools direction: white sheets on a cool grey canvas, one
  cobalt accent, content first. Use for transcripts, writing, settings and
  dense work tools. Not a default for everything; choose directions with
  visual-directions.
---

# Direction: Quiet Future

Set a clear priority with type, space, and calm surfaces. Let the product’s content and interactions supply its character.

This is one of ten directions in the [direction library](../../references/direction-library.md). It suits reading and dense tools; for dashboards, apps and sites, compare it with the others in [visual directions](../visual-directions/SKILL.md) first. Uppercase mono micro-labels and hand-drawn doodles are not part of it.

## Starting tokens

```css
:root {
  --canvas: #F3F5F9;
  --surface: #FFFFFF;
  --tint: #E9EEFF;
  --rim: #E3E7EE;
  --ink: #0E1014;
  --ink-2: #4B515C;
  --ink-3: #656B75; /* metadata, timestamps, dimmed decimals; the lightest grey text may have */
  --accent: #2B50FF;
  --accent-ink: #FFFFFF;
  --focus: #2B50FF;
  --ease: cubic-bezier(0.32, 0.72, 0, 1);
  --font: "Onest", system-ui, sans-serif;
  --mono: "JetBrains Mono", ui-monospace, monospace;
}
```

Map the roles to existing tokens where possible. Choose one strong accent for identity or action. Give status colors labels or icons and check contrast on their actual surface. Quiet Future works with other hues and with a dark theme when the brief calls for one.

## Type and layout

- Use medium-weight, slightly tightened display type on spacious screens. Use readable leading and normal tracking for forms, labels, and reading surfaces. Test Cyrillic or other scripts in the chosen font if the product uses them.
- Use size, weight, and spacing to make the focal point obvious. Use mono sparingly for identifiers or timestamps. Align dynamic columns with tabular figures.
- Group related information with space and a shared alignment. Add dividers or layers when they explain relationships. Use tighter density for repeated rows and more room where people read or make an important choice.
- Choose radii for the project’s geometry. Soft inner and outer corners align well when the inner radius accounts for the inset.
- Use one recognisable detail when it helps. An appointment grid organized by part of day or a well-labeled focus state can give the view a more specific identity than an illustration.

## Motion and checks

Use [craft motion](../craft-motion/SKILL.md) for a brief transition that explains an action or change. Keep control feedback immediate, respect reduced motion, and make the result understandable in a static frame.

- Can a new user identify the task and next step?
- Does the page retain its hierarchy and readable content on a narrow screen?
- Can users distinguish the active, focused, error, and disabled states?
- Do the palette and type suit this product and its content?

See [working examples](../../examples/README.md) for variations.
