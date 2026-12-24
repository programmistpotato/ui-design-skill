---
name: design-review
description: >-
  Review UI code, rendered screens, or screenshots. Identify issues in the
  main flow, hierarchy, accessibility, and states. Prioritize evidence-backed
  findings and give fixes that fit the existing product and its components.
---

# Design review

Identify the platform, user, and task first. If the page can be opened, start with the [self-check](../../SKILL.md#self-check): it finds what can be measured and clicked, so your own time goes to the flow and the hierarchy. Then follow the main flow in the real route. Inspect the components and tokens that own the behavior and styling. For screenshots, report visible findings and flag interaction or code details that need a rendered check.

## What to inspect

- **Task and hierarchy.** Can users find the next step? Check labels, content order, competing actions, and the density required by the task.
- **Interaction and recovery.** Check keyboard and touch, focus order and return, validation, feedback, and the loading, empty, error, and success states that the flow reaches.
- **Responsive and accessible layout.** Look for clipping at narrow widths and zoom. Measure contrast for the actual text or control and its surface. Check semantic names, target size, and reduced motion where applicable.
- **Consistency.** Compare type, spacing, color, and states to the existing design system. Check for [common template pitfalls](../anti-ai-slop/SKILL.md) if the design feels interchangeable.
- **Evidence.** Use the [accessibility guide](../craft-accessibility-writing/SKILL.md) and [stress test](../stress-test/SKILL.md) to reproduce relevant findings. [UI mistakes](../../references/ui-errors.md) names the usual cause and fix for each, and lists what no script can see.

## Report

Lead with issues that stop people from completing the task. For each finding, name the affected route or component, give a reproduction or visible observation, explain the impact, and propose the smallest concrete fix. Add refinement notes only when they materially improve the result. Do not paste the audit: merge findings with one cause, drop the ones that do not matter here, and add what you saw yourself. State what you tested and where verification was limited.

Example: A filter menu closes on Escape, and focus lands at the top of the page. Keyboard users have to tab back through the header. Configure the existing popover to restore focus to the filter button, and verify that the applied filter survives reopening it.
