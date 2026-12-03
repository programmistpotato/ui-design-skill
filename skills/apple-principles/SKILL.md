---
name: apple-principles
description: >-
  Applies Apple's 8 core design principles (Purpose, Agency, Responsibility,
  Familiarity, Flexibility, Simplicity, Craft, Delight) to any brand or stack
  without cloning Apple's visual skin. Use when making UX or product architecture
  decisions. Skip for low-level CSS math.
---

# Apple's 8 Design Principles (Brand- & Stack-Agnostic)

**Apply the principles, never clone the skin.** Preserve the product's brand, typeface, and palette. Never inject fake iOS Dynamic Islands or macOS traffic lights into non-Apple apps.

* **Owns:** Product judgment, subtraction mindset, cross-platform ergonomics.
* **Defer:** Anti-slop lock -> [anti-ai-slop](../anti-ai-slop/SKILL.md); Concrete CSS rules -> `craft-*` skills.

---

## The 8 Principles -> Concrete Engineering Rules

| Principle | Engineering Mandate |
| :--- | :--- |
| **1. Purpose** | Every element justifies its pixels. Subtract decorative boxes, extra borders, and vanity copy first. |
| **2. Agency** | Users stay in control: actions are direct, interruptible mid-flight, and reversible (`Undo` beats modal nags). |
| **3. Responsibility** | Accessibility (`>= 4.5:1` contrast, `:focus-visible`, `200%` zoom, Reduced Motion/Transparency) is blocking. |
| **4. Familiarity** | Honor platform idioms: native scroll, `Esc` closes, `Tab` navigates, `Cmd/Ctrl+K` searches. |
| **5. Flexibility** | Layouts survive `320px` mobile, `2560px` ultrawide, `3x` copy length, RTL, and empty/offline states. |
| **6. Simplicity** | Group by whitespace/proximity instead of borders; cap mobile bottom nav at `3–5` peer items. |
| **7. Craft** | Precision lives in seams: concentric radii, layered rims/shadows, optical nudges, `tabular-nums`. |
| **8. Delight** | Earned tactile responsiveness through physical timing — never gimmicks that slow repeat workflows. |

---

## Cross-Platform Translation

* **Web / React / Tailwind:** Native scroll, semantic `<button>`/`<nav>`, visible `:focus-visible`, custom brand tokens.
* **Desktop (Electron / Tauri):** High `13–14px` density, keyboard shortcuts, collapsible panes, clean window resizing.
* **Mobile (Flutter / RN / Native):** `Safe Area` insets, `44x44px` touch floor, thumb-zone primary CTAs, swipe-back.
