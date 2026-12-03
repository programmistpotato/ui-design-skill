---
name: craft-layout
description: >-
  Enforces spatial layout engineering: 4/8px proximity rhythm, 44px touch
  targets, modality ladder, CLS prevention, safe areas, and responsive clarity.
  Use when structuring screens, grids, forms, or navigation.
---

# Craft: Layout, Proximity & Ergonomics

Strong layout communicates structure through **proximity and whitespace** rather than cluttering screens with boxes and divider lines.

## Scope
* **Owns:** Spacing scale, proximity grouping, hit target sizing, modality selection, safe areas, and layout stability.
* **Does Not Own:** Card border radius or shadow formulas ([craft-surfaces](../craft-surfaces/SKILL.md)).

---

## 1. The Proximity & Whitespace Scale (`4px / 8px`)

Group elements by **distance**, not by drawing borders around everything:

$$\text{Internal Padding} \le \text{Sibling Gap} < \text{Section Gap}$$

* **Tight (`4px`–`8px`):** Label to its helper hint, icon to its text, tightly paired metadata.
* **Component (`12px`–`16px`):** Padding inside list rows, form groups, and mobile cards.
* **Section (`24px`–`48px`):** Separation between unrelated groups of controls or content blocks.
* **One Primary Action Per Region:** Keep at most one solid primary CTA per viewport/dialog; demote secondary actions to subtle fills or borderless text buttons.

---

## 2. Hit Target Ergonomics

* **Touch Platforms (Mobile / Tablet / Responsive Web):** Minimum interactive target **`44 x 44px`**.
* **Dense Desktop Web/Native:** Minimum comfortable target **`32 x 32px`** (with `4px–8px` clearance between destructive and safe actions).
* **Invisible Hitbox Expansion:** If a visual icon is `16–20px`, expand its clickable area via padding or a transparent pseudo-element (`inset: -10px`) so visual rhythm stays tight while taps never miss.

---

## 3. The Modality Ladder (Lightest Interruption First)

Always pick the least disruptive pattern that finishes the user's task:

```text
Inline Edit / Disclosure  ->  Popover / Menu  ->  Drawer / Sheet  ->  Modal Dialog  ->  Blocking Alert
(Zero context loss)           (Anchored small)    (Multi-field)       (Focused task)     (Irreversible only)
```

* **Navigation Restraint:** Limit mobile bottom navigation to `3–5` peer destinations; use collapsible sidebars or command bars (`Cmd/Ctrl+K`) for deep desktop workspaces.

---

## 4. Layout Stability & Resilience

* **Zero Cumulative Layout Shift (CLS):** Reserve explicit `aspect-ratio` or container height for images, async badges, and skeletons before data arrives.
* **Safe Areas:** Pad fixed bottom/top bars with `env(safe-area-inset-bottom)` / `env(safe-area-inset-top)` so notches and home bars never clip controls.
* **Flexbox Safety:** Set `min-width: 0` on text containers inside `display: flex` rows so long strings wrap or truncate cleanly instead of pushing sibling buttons off-screen.
