---
name: craft-accessibility-writing
description: >-
  Enforces hard blocking WCAG 2.2 accessibility floors (keyboard navigation,
  focus rings, ARIA, 200% text scaling) and calm, specific UX writing (alerts,
  empty states, error recovery). Use on every interface component and screen.
---

# Craft: Accessibility Floors & Calm UX Writing

Accessibility is a **blocking requirement**, not polish. Clear, respectful microcopy is part of interface ergonomics.

## Scope
* **Owns:** Keyboard navigation, focus rings, screen reader semantics, `200%` text scaling, and UX microcopy (labels, empty states, alerts, errors).
* **Does Not Own:** Contrast math tokens ([craft-color](../craft-color/SKILL.md)) or motion timing ([craft-motion](../craft-motion/SKILL.md)).

---

## 1. Hard Blocking Accessibility Floors

Every component must pass all 6 checks before shipping:

1. **Keyboard Navigation:** Reachable via `Tab` / `Shift+Tab`, activatable via `Enter` / `Space`, dismissible via `Escape` (modals/menus/popovers), arrow-key navigable inside menus/tabs/radio groups.
2. **Visible Focus Rings:** **Never** write `outline: none` without an unmistakable `:focus-visible` ring (`>= 2px`, `>= 3:1` contrast, `2px` offset).
3. **Semantic Structure & Labels:** Use native `<button>`, `<a href>`, `<nav>`, `<main>` before `<div>`. Every icon-only button requires a clear `aria-label`; toggles require `aria-checked` / `aria-pressed`.
4. **200% Text Scaling:** Use `rem` for font sizes and `min-height` (never fixed `height`) on buttons and rows containing text so zooming to `200%` never clips labels.
5. **Motion & Transparency Preferences:** Honor `prefers-reduced-motion` and `prefers-reduced-transparency`.
6. **Logical Reading Order:** DOM order matches visual focus order; trap focus inside open modal dialogs and restore focus to the trigger element on close.

---

## 2. Calm, Specific UX Writing

* **Tone:** Direct, calm, human, zero exclamation marks (`!`) in UI chrome, zero filler (*"Please note..."*, *"Oops! Something went wrong :("*).
* **Action-Named Buttons:** Every button uses an imperative verb naming the outcome (`Save Changes`, `Delete Project`, `Continue`, `Export CSV`) — never vague `OK` or `Yes / No`.
* **Destructive Confirmations:**
  * **Avoid:** `"Confirm"` / `"Are you sure you want to proceed?"` -> `[No]` `[Yes]`.
  * **Write:** `"Delete \"Q4 Roadmap\"?"` / `"This permanently removes the project and its 12 files."` -> `[Cancel]` `[Delete Project]` (destructive red).
* **Designed Empty States:** Never leave a blank canvas. Pair a quiet monochrome icon + clear 2–4 word heading (*"No Invoices Yet"*) + 1-line explanation + single primary CTA (*"Create Invoice"*).
* **Human Error Recovery:** State *what* failed and *how to recover* (*"Couldn't save changes. Check your connection and try again."*) with a direct `Retry` button.
