---
name: ui-design
description: >-
  Design, build, improve, or review web, mobile, and desktop interfaces. Turn
  vague briefs into clear, minimal, contemporary UI with an obvious next step,
  useful states, and a stack that fits the project. Apply to screens, flows,
  components, and design systems. Skip backend-only work.
---

# UI Design Skill

Make the next useful action easy to find, understand, and complete. Keep the product’s voice and established design system. Use [Quiet Future](./skills/quiet-future/SKILL.md) as a starting point for new screens with no direction.

## Workflow

1. **Read the brief and the project.** Identify the user, the job they came to do, and the hardest decision on the screen. For an existing UI, inspect the real route, components, tokens, dependencies, and interaction patterns. For an ambiguous brief, use [read-the-brief](./skills/read-the-brief/SKILL.md) and state consequential assumptions.
2. **Choose the right deliverable.** For a build or redesign, follow the normal entry point. For improvements to an existing interface, start from its visual baseline and keep the user’s preferred direction. For a review, give prioritized issues with evidence, impact, and concrete fixes. For a concept or prompt, describe the flow, hierarchy, relevant states, and constraints in the requested format.
3. **Set the hierarchy.** Pick the main action or piece of information. Group related content, give functions concrete labels, and make secondary actions easy to find when needed. Keep the design lock proportional to the change. Use [design recipes](./skills/design-recipes/SKILL.md) or [patterns](./skills/craft-patterns/SKILL.md) only where they solve the task.
4. **Build with the project’s stack.** Reuse components and tokens, then reach for native controls. For interactions that need keyboard navigation, focus management, or complex state, choose a compatible primitive using the [implementation reference](./references/implementation.md). Add a dependency for a specific capability and follow the installed version’s documentation.
5. **Verify the main flow.** Check the states the user can actually reach, including loading, empty, error, and recovery where relevant. Check focus, keyboard and touch, narrow widths, zoom, long content, and motion preferences. Use the [review](./skills/design-review/SKILL.md) and [stress test](./skills/stress-test/SKILL.md) as needed. Report what you verified.

## Improve an existing design

1. **Find the baseline.** Inspect the current screen or the version the user prefers. Record its recognizable details, such as the headline treatment, navigation, spacing, surfaces, and accent. Capture wide and narrow views if available.
2. **Tie each change to a task.** Pick the issue to solve and the expected behavior. Preserve familiar routes, terminology, and visual details while improving the requested flow. Reuse its components, tokens, and responsive patterns.
3. **Compare like for like.** Use the same content and viewport for before-and-after checks. Test the changed states and confirm that the screen is still recognizable. Ask about direction only when the intended baseline is genuinely ambiguous and the choice would change the work.

## Design lock

Use this as a short working note for a new view or broader redesign. A focused edit may need a single sentence.

```text
Task and hierarchy — Who comes here, what do they need, and what leads?
Direction and tokens — Which typography, surfaces, spacing, and accents serve the task?
Composition — How do groups, density, and layout adapt to the available space?
Behavior and stack — Which components and states matter? What does motion clarify?
```

Example for workspace preferences ([demo](./examples/workspace-settings.html)):

- **Task and hierarchy.** Members change their notification and display preferences. The current values are visible in labeled rows. Saving leads only when changes are pending.
- **Direction and tokens.** Warm paper, quiet dividers, readable system type, and violet for emphasis. The theme preview reflects the selected appearance.
- **Composition.** A compact preview sits beside the settings on desktop and follows the form on narrow screens. Labels stay beside the controls they describe.
- **Behavior and stack.** Native checkboxes and radios, a pending state, and a save confirmation. CSS Grid handles layout. Check that saving keeps keyboard focus and that discarding restores the saved values.

## Minimal, clear, modern

- Give each view a clear priority. A reading tool may lead with text, a queue with the next item, and a booking screen with available times.
- Use spacing and typography to group content. Put a surface, border, or shadow where it conveys a boundary, state, or elevation. Choose density for the job and device.
- Reserve emphasis for action, meaning, or identity. Functional states can use additional color with labels or icons. Keep contrast in every state and theme.
- Write with the product’s vocabulary. Include realistic units and formats. Treat demo content as fictional, and keep real claims grounded in supplied evidence.
- Add a distinctive detail when it helps people recognize the product or understand a state. Motion should explain a change, respond to a gesture, or confirm an action. Use [motion guidance](./skills/craft-motion/SKILL.md) for timings and reduced-motion behavior.

## References

| Task | Read |
| :--- | :--- |
| Turn a vague brief into choices | [Read the brief](./skills/read-the-brief/SKILL.md) |
| Select a direction or pattern | [Quiet Future](./skills/quiet-future/SKILL.md), [design recipes](./skills/design-recipes/SKILL.md), [craft patterns](./skills/craft-patterns/SKILL.md) |
| Choose components, styling, or libraries | [Implementation and stacks](./references/implementation.md) |
| Refine visual details | [Typography](./skills/craft-typography/SKILL.md), [layout](./skills/craft-layout/SKILL.md), [color](./skills/craft-color/SKILL.md), [surfaces](./skills/craft-surfaces/SKILL.md), [spatial UI](./skills/craft-spatial-3d/SKILL.md) |
| Check interaction and writing | [Accessibility and UI copy](./skills/craft-accessibility-writing/SKILL.md), [motion](./skills/craft-motion/SKILL.md), [design review](./skills/design-review/SKILL.md), [stress test](./skills/stress-test/SKILL.md) |
| Explore or explain directions | [Design variants](./skills/design-variants/SKILL.md), [explain craft](./skills/explain-craft/SKILL.md), [Apple principles](./skills/apple-principles/SKILL.md), [common template pitfalls](./skills/anti-ai-slop/SKILL.md) |

Use the [working examples](./examples/README.md) to study implementation choices. Draw on design references for principles and create original content and layouts.

## Optional static audit

```bash
python3 scripts/audit_design_craft.py <changed-file-or-directory> --strict
```

Use the auditor when it supports the changed files. Findings are signals to inspect. Verify the main flow in a rendered view where possible. A passing score alone cannot verify contrast, keyboard behavior, or usability.
