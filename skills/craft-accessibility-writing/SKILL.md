---
name: craft-accessibility-writing
description: >-
  Enforces blocking WCAG 2.2 accessibility floors (keyboard nav, :focus-visible,
  ARIA, 200% zoom) and calm, specific UX copy free of AI marketing buzzwords.
  Use on every interactive component, alert, empty state, and label. Skip for
  CSS shadows or motion curves.
---

# Craft: Blocking Accessibility & Human UX Copy

Accessibility is a **hard blocking floor**; calm, concrete microcopy makes interfaces trustworthy.

* **Owns:** Keyboard reachability, focus rings, semantic HTML/ARIA, `200%` text scaling, and human UX writing.
* **Defer:** Color contrast math -> [craft-color](../craft-color/SKILL.md); Motion prefs -> [craft-motion](../craft-motion/SKILL.md).

---

## 1. Accessibility Checks

The [self-check](../../SKILL.md#self-check) tests most of this on the rendered page. Build it in from the start so that the check has nothing to find.

1. **Keyboard Navigation:** Full `Tab` / `Shift+Tab`, `Enter`/`Space` activation, `Escape` dismissal, Arrow keys inside menus/tabs.
2. **Visible Focus Rings:** Never use `outline: none` without a `>= 2px`, `>= 3:1` contrast `:focus-visible` ring (`2px` offset).
3. **Semantic Elements & ARIA:** Native `<button>`, `<a>`, `<nav>`, `<main>` first; explicit `aria-label` on icon-only buttons; `aria-checked`/`aria-expanded` on controls.
4. **200% Text Scaling:** Use `rem` + `min-height` (never fixed `height` on text buttons/rows).
5. **System Preferences:** Honor `prefers-reduced-motion` and `prefers-reduced-transparency`.
6. **Focus Containment:** Trap focus in open modals and restore focus to the trigger on close.
7. **Contrast and targets.** Check text, focus indicators, and relevant control boundaries in context. Aim for 44 CSS px for touch where practical. For web WCAG 2.2 AA, [Target Size (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html) is generally 24 by 24 CSS px, with spacing and other exceptions.

## 2. Calm, Specific UX Copy (Anti-Slop Writing)

* **Domain Specificity Over Hype:** Replace generic AI copy with concrete numbers, time, and verbs.
* **Empty States (`0` items):** Monochrome icon + 2–4 word title (*"No Invoices Yet"*) + 1-line guidance + 1 CTA (*"Create Invoice"*).
* **Error Recovery:** State *what* failed + direct `Retry` action (*"Couldn't save changes. Check your connection and try again."*).

| Ban (AI / Generic Copy) | Replace With (Human Craft) |
| :--- | :--- |
| *"Supercharge / Revolutionize / Seamlessly / Next-Gen!!"* | Specific capability or a measured metric when evidence is available |
| *"Confirm: Are you sure? [No] [Yes]"* | *"Delete \"Staging Cluster\"?"* -> `[Cancel]` `[Delete]` |
| `outline: none` on inputs/buttons | `:focus-visible { outline: 2px solid currentColor; outline-offset: 2px; }` |
