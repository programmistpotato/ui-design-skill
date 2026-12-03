---
name: apple-principles
description: >-
  Applies Apple's 8 core design principles (Purpose, Agency, Responsibility,
  Familiarity, Flexibility, Simplicity, Craft, Delight) to any product, brand,
  or tech stack without copying Apple's visual skin. Use when architecting,
  evaluating, or refining web, mobile, desktop, or cross-platform interfaces.
---

# Apple Design Principles (Brand- & Stack-Agnostic)

**Apply the principles, never clone the skin.** Preserve the product's own brand, typeface, and color identity. Never fake iOS Dynamic Islands, macOS traffic lights, or Apple system palettes onto non-Apple apps unless the user explicitly asks for native Apple platform chrome.

## Scope
* **Owns:** High-level product judgment, interaction philosophy, the 8 Apple design principles, and cross-platform translation rules.
* **Does Not Own:** Specific CSS pixel tokens or code recipes — defer to [craft-surfaces](../craft-surfaces/SKILL.md), [craft-typography](../craft-typography/SKILL.md), [craft-color](../craft-color/SKILL.md), [craft-motion](../craft-motion/SKILL.md), [craft-layout](../craft-layout/SKILL.md), and [craft-accessibility-writing](../craft-accessibility-writing/SKILL.md).

---

## The 8 Design Principles

1. **Purpose** — Every element, animation, and word must justify its existence. Remove decorative borders, redundant labels, and vanity metrics before adding anything new.
2. **Agency** — Users stay in control. Actions are predictable, direct, interruptible mid-flight, and reversible (`Undo` beats nagging confirmation dialogs).
3. **Responsibility** — Accessibility, contrast, ergonomics, privacy, `Reduce Motion`, and `Reduce Transparency` are hard blocking floors — never optional post-launch polish.
4. **Familiarity** — Honor platform mental models: native scroll physics, standard keyboard shortcuts (`Esc` closes, `Tab` advances, `Cmd/Ctrl+K` searches), and clear click/hover affordances.
5. **Flexibility** — Interfaces survive real-world stress: `320px` narrow viewports to ultrawide monitors, `200%` text scaling, long translations, RTL mirroring, and empty/offline states.
6. **Simplicity** — Strip visual noise so hierarchy reads in under a second. Group related items by proximity (`whitespace`) instead of wrapping every block in heavy boxes.
7. **Craft** — Precision lives in the seams: concentric corner radii, layered ambient/contact shadows, optical icon alignment, `tabular-nums`, and restrained easing curves.
8. **Delight** — Subtle, tactile responsiveness earned through physical timing and clarity — never gimmicky bounce loops or confetti that slow repeat workflows.

---

## Cross-Platform Translation Rule

| Stack | How Principles Apply Without Cloning Apple Skin |
| :--- | :--- |
| **Web / React / Tailwind** | Respect native browser history/scroll, semantic HTML, `:focus-visible`, and the brand's own tokens with disciplined contrast and spacing. |
| **Desktop (Electron / Tauri)** | Support keyboard-first density, multi-pane clarity, `Esc`/shortcut conventions, and window resizing down to compact widths. |
| **Mobile (Flutter / RN / Native)** | Respect safe areas, `44x44px` minimum touch targets, thumb-zone primary actions, and edge/swipe gesture expectations. |

---

## Do / Avoid
* **Do:** Ask *"What can we delete from this screen without losing clarity?"* on every pass.
* **Avoid:** Imitating Apple hardware bezels, copying `#007AFF` over an existing brand color, or adding frosted blur everywhere just to look "premium."
