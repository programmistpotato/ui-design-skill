---
name: craft-motion
description: >-
  Design UI motion that explains a state change, preserves spatial context,
  confirms an action, or responds to direct manipulation. Use when adding or
  reviewing transitions, gestures, or animated demos.
---

# Craft: purposeful motion

Name what the motion communicates. Keep input, focus, selection, and status updates immediate. A short animation can follow the change without delaying work.

| Interaction | Starting point |
| :--- | :--- |
| Keyboard focus, repeated shortcuts, a dragged slider | Immediate. Keep the visual state synchronized with the input. |
| Button feedback, toggles, tabs | 120–200 ms |
| Menu or popover | 150–220 ms in, 100–150 ms out. Set the origin near the trigger. |
| Drawer or related layout change | 220–350 ms. Preserve where the view came from and where focus returns. |
| Product demo or illustrative reveal | One short sequence, with a meaningful static result and direct user control. |

Use an ease-out curve for entry and a quicker exit. Animate opacity or transforms where practical. Animate clipping for a comparison when it conveys the split. Measure on a narrow or low-powered device when effects cover a large area. Avoid hiding useful content behind a delayed entrance.

## Implementation

- Use CSS for small state transitions. Use the Web Animations API for a cancellable sequence. Use an existing motion library when layout coordination, exit handling, or gestures justify it.
- Stop or replace the active animation when the user interrupts it. Pause off-screen decorative work. Preserve scroll position and avoid unnecessary layout updates.
- Prefer a single demonstration near the relevant content. For movement that starts automatically and lasts longer than five seconds alongside other content, provide a pause, stop, or hide control when required by WCAG.
- Respect `prefers-reduced-motion` in CSS and JavaScript. Show final states immediately, including when the preference changes while the page is open. Keep the interaction and its feedback available.

```css
.control {
  transition: background-color 160ms ease-out, transform 160ms ease-out;
}

@media (prefers-reduced-motion: reduce) {
  .control { transition: none; }
}
```

Test input during motion, returning to the view, keyboard focus, and reduced motion. See [the homepage comparison](../../index.html) for a one-time reveal paired with a native keyboard-operable range input.
