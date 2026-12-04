---
name: ui-design
description: >-
  Design, build, improve, or review web, mobile, and desktop interfaces. Find
  and adapt visual references, including Dribbble shots, into clear UI with
  useful states and a stack that fits the project. Apply to screens, flows,
  components, and design systems. Skip backend-only work.
---

# UI Design Skill

Make the next useful action easy to find, understand, and complete. Start from the product’s content, audience, and established design system.

## Workflow

1. **Read the brief and the project.** Identify the user, the job they came to do, and the hardest decision on the screen. For an existing UI, inspect the real route, components, tokens, dependencies, and interaction patterns. For an ambiguous brief, use [read-the-brief](./skills/read-the-brief/SKILL.md) and state consequential assumptions.
2. **Choose the right deliverable.** For a build or redesign, follow the normal entry point. For improvements to an existing interface, start from its visual baseline and keep the user’s preferred direction. For a review, give prioritized issues with evidence, impact, and concrete fixes. For a concept or prompt, describe the flow, hierarchy, relevant states, and constraints in the requested format.
3. **Research references before choosing a visual direction.** Open supplied shots first. When web access is available, search Dribbble for new interfaces and substantial visual redesigns, even when the brief has no links. Select a few examples by task and platform, then turn specific observations into design choices and checks. Follow [reference research](./skills/reference-research/SKILL.md) for search, source verification, and offline fallback. For a focused edit, the existing interface is usually the reference.
4. **Set the hierarchy.** Pick the main action or piece of information. Group related content and label functions with the product’s own words. Use the [design lock](#design-lock) to describe the direction at a scale that fits the change. [Soft Bento](./skills/soft-bento/SKILL.md) and [Quiet Future](./skills/quiet-future/SKILL.md) are starting points when they fit the brief.
5. **Build with the project’s stack.** Reuse components, tokens, and native controls. For a new project without a specified stack, follow the React + TypeScript + Vite default in [implementation and stacks](./references/implementation.md). Choose compatible primitives when controls need complex behavior. For three.js or WebGL, follow [3D on the web](./skills/craft-3d-web/SKILL.md) and use the [React three.js starter](./templates/react-three-starter/) when it fits.
6. **Verify the result.** Open the real route. Exercise the main task and the states it reaches, then check the design decisions from the references at the target sizes. Use the [review](./skills/design-review/SKILL.md) and [stress test](./skills/stress-test/SKILL.md) as needed. Report the sources that shaped the result, what changed, and what you actually verified.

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
References, when used — Which source led to each change, and how will you check it?
```

Example for a film review workspace ([demo](./examples/review-desk.html)):

- **Task and hierarchy.** Reviewers watch one cut, inspect time-coded notes, resolve them, and decide whether the cut is ready. The footage gets the widest column and the decision stays pinned in the top bar.
- **Direction and tokens.** Screening-room dark (`#0A0B0E` canvas, `#111318` panels), readable ink, tabular mono timecodes, and one amber accent reserved for the playhead, timeline pins, and open notes.
- **Composition.** Full-height split: `1fr` footage + filmstrip timeline + 3 cut versions beside a `400px` notes rail. Below `1000px`, notes stack cleanly beneath the cuts.
- **Behavior and stack.** Native `<video>` + `<input type="range">` scrubber + frame-strip timeline with clickable avatar pins. Check that every pin seeks, approval unlocks only when open notes reach zero, and each cut keeps its own draft and decision.

## Quality checks

- **First view.** The main action or information is easy to find at the target size. A work app can start with its queue or media, while a landing page can use imagery to make its offer clear.
- **Visual hierarchy.** Give the primary action, selection, and status distinguishable treatments. Read text and controls against their actual backgrounds. Use [color](./skills/craft-color/SKILL.md) and [accessibility](./skills/craft-accessibility-writing/SKILL.md) guidance.
- **Product detail.** Use the product’s vocabulary, realistic units, and a control that fits the task. For example, show available times and capacity together in a booking flow, or let reviewers seek by a note’s timecode.
- **Working states.** Try every changed control in the actual flow. Check reachable loading, empty, error, disabled, and success states. Exercise a recovery path, such as a full date with another day available.
- **Responsive and accessible.** On the web, inspect a wide view around `1280–1440px` and a narrow view around `390px` unless the product targets other sizes. Check keyboard focus, touch, long labels, and motion preferences where applicable. Make sure required content remains readable and operable.
- **Evidence.** Verify the decision that each reference informed, such as finding a filter, reading a selected time, or keeping a heading legible over media. Treat a static audit as a code signal. Name any behavior that could not be exercised.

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
| Find and apply Dribbble references | [Reference research](./skills/reference-research/SKILL.md), [reference study](./references/reference-analysis.md) |
| Select a direction or pattern | [Soft Bento](./skills/soft-bento/SKILL.md) for bright, calm healthcare and product UI, [Quiet Future](./skills/quiet-future/SKILL.md), [design recipes](./skills/design-recipes/SKILL.md), [craft patterns](./skills/craft-patterns/SKILL.md) |
| Choose components, styling, or libraries | [Implementation and stacks](./references/implementation.md) |
| Build a 3D or immersive site with three.js | [3D on the web](./skills/craft-3d-web/SKILL.md), [three.js in React recipes](./references/threejs-react.md), [starter project](./templates/react-three-starter/) |
| Refine visual details | [Typography](./skills/craft-typography/SKILL.md), [layout](./skills/craft-layout/SKILL.md), [color](./skills/craft-color/SKILL.md), [surfaces](./skills/craft-surfaces/SKILL.md), [spatial UI](./skills/craft-spatial-3d/SKILL.md) |
| Check interaction and writing | [Accessibility and UI copy](./skills/craft-accessibility-writing/SKILL.md), [motion](./skills/craft-motion/SKILL.md), [design review](./skills/design-review/SKILL.md), [stress test](./skills/stress-test/SKILL.md) |
| Explore or explain directions | [Design variants](./skills/design-variants/SKILL.md), [explain craft](./skills/explain-craft/SKILL.md), [Apple principles](./skills/apple-principles/SKILL.md), [common template pitfalls](./skills/anti-ai-slop/SKILL.md) |

Use the [working examples](./examples/README.md) to study implementation choices. Draw on design references for principles and create original content and layouts.

## Optional static audit

```bash
python3 scripts/audit_design_craft.py <changed-file-or-directory> --strict
```

Use the auditor when it supports the changed files. Findings are signals to inspect. Verify the main flow in a rendered view where possible. A passing score alone cannot verify contrast, keyboard behavior, or usability.
