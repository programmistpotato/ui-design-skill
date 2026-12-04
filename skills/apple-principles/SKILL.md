---
name: apple-principles
description: >-
  Apple's design thinking as concrete, checkable rules: the three foundations
  (hierarchy, harmony, consistency), clarity-deference-depth, and eight working
  principles, each with a do/don't and a quick test. Use when deciding what a
  screen should contain, what to remove, and what deserves emphasis. Brand- and
  stack-agnostic: apply the thinking, never copy Apple's visual identity.
---

# Apple Principles, Made Checkable

**Apply the thinking, never the skin.** No fake Dynamic Islands, SF Symbols or traffic lights on non-Apple products. Keep the product's own brand.

## 1. Three foundations

| Foundation | Means | Do | Don't | Test |
| :--- | :--- | :--- | :--- | :--- |
| **Hierarchy** | The most important thing is the most visible | One focal element per view; size and weight contrast of at least 2× between levels | Five things in bold, three things in the accent colour | Blur your eyes: can you still tell the order? |
| **Harmony** | Interface and content feel made of one material | Radii, spacing and type follow one scale; controls echo the device's rounded geometry | Mixed radii (`4px` here, `20px` there), mixed icon styles | Do any two similar things look accidentally different? |
| **Consistency** | Same thing, same look, same place | One button style per role; same verb for the same action everywhere | "Save" here, "Apply" there, "OK" elsewhere for the same action | Could a user predict where the next control is? |

## 2. Clarity, deference, depth

* **Clarity.** Text is legible at every size, icons are precise, every element has a reason. *Do:* label icons when meaning isn't universal. *Don't:* rely on a lone icon for "Archive".
* **Deference.** The UI steps back so content leads. *Do:* white or tinted surfaces, quiet chrome, content full-bleed. *Don't:* decorative gradients behind data.
* **Depth.** Layers and motion explain where things are. *Do:* sheets slide over the context they came from; the background stays visible. *Don't:* a full-page swap for a small edit.

## 3. Eight working principles

| Principle | Rule | Do | Don't |
| :--- | :--- | :--- | :--- |
| **Purpose** | Every element earns its pixels | Remove one element; if nothing breaks, it stays removed | Keep "Welcome back!" banners that say nothing |
| **Agency** | Users stay in control | Undo after an action; let any motion be interrupted | "Are you sure?" dialogs for reversible things |
| **Responsibility** | Accessibility is not optional | 4.5:1 text contrast, visible focus, 200% zoom, reduced motion | Grey-on-grey placeholder text as the only label |
| **Familiarity** | Honour platform habits | `Esc` closes, swipe back works, links look like links | Custom scrollbars, hijacked scrolling |
| **Flexibility** | Works for every context | 320px to 2560px, long names, empty and full states | A layout that only works with the demo data |
| **Simplicity** | Fewer, better decisions | One primary action per screen; progressive disclosure | Every setting on the first screen |
| **Craft** | Precision in the seams | Concentric radii, optical alignment, tabular figures | Icons 1px off centre, jittering numbers |
| **Delight** | Earned, never in the way | One small moment that rewards an action | Confetti on every click; animations that slow repeat tasks |

## 4. Three quick tests (run on every screen)

1. **Three-second test.** Show it for three seconds. Can someone say what it is for and what to do next?
2. **Squint test.** Blur the screen. Is the focal element still the strongest shape?
3. **Remove test.** Delete the least important element. Is the screen better? Repeat until the answer is no.

## 5. Per platform

* **Web:** native scroll, semantic `<button>` and `<nav>`, visible `:focus-visible`, URLs for every state worth sharing.
* **Mobile:** safe-area insets, `44×44` targets, primary action in the thumb zone, swipe back.
* **Desktop:** `13–14px` density, keyboard shortcuts for every frequent action, resizable panes, hover reveals secondary actions.

Defer: what it looks like → [visual-directions](../visual-directions/SKILL.md); how it avoids looking generated → [anti-ai-slop](../anti-ai-slop/SKILL.md).
