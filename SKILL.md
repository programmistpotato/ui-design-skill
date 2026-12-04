---
name: ui-design
description: >-
  Design, build, improve, or review web, mobile, and desktop interfaces. Turn
  vague briefs into clear, minimal, contemporary UI with an obvious next step,
  useful states, and a stack that fits the project. Apply to screens, flows,
  components, and design systems. Skip backend-only work.
---

# UI Design Skill

Make the next useful action easy to find, understand, and complete. Keep the product’s voice and established design system. For new clinical websites, patient portals, and healthcare dashboards, start with [Soft Bento](./skills/soft-bento/SKILL.md). Use [Quiet Future](./skills/quiet-future/SKILL.md) for other new screens without a direction. When the user supplies references, identify the specific choices they like and adapt those to the product.

## Workflow

1. **Read the brief and the project.** Identify the user, the job they came to do, and the hardest decision on the screen. For an existing UI, inspect the real route, components, tokens, dependencies, and interaction patterns. For an ambiguous brief, use [read-the-brief](./skills/read-the-brief/SKILL.md) and state consequential assumptions.
2. **Choose the right deliverable.** For a build or redesign, follow the normal entry point. For improvements to an existing interface, start from its visual baseline and keep the user’s preferred direction. For a review, give prioritized issues with evidence, impact, and concrete fixes. For a concept or prompt, describe the flow, hierarchy, relevant states, and constraints in the requested format.
3. **Set the hierarchy.** Pick the main action or piece of information. Group related content, give functions concrete labels, and make secondary actions easy to find when needed. Keep the design lock proportional to the change. Use [design recipes](./skills/design-recipes/SKILL.md) or [patterns](./skills/craft-patterns/SKILL.md) only where they solve the task.
4. **Build with the project’s stack.** Reuse components and tokens, then reach for native controls. For a new project with no stack given, use **React + TypeScript + Vite**, or Next.js when the site needs routing, SSR or SEO. Write a single static HTML file only when the user asks for one or for a throwaway prototype. For 3D, WebGL or three.js, follow [craft-3d-web](./skills/craft-3d-web/SKILL.md) and start from the [React three.js starter](./templates/react-three-starter/). For interactions that need keyboard navigation, focus management, or complex state, choose a compatible primitive using the [implementation reference](./references/implementation.md). Add a dependency for a specific capability and follow the installed version’s documentation.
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

Example for a film review workspace ([demo](./examples/review-desk.html)):

- **Task and hierarchy.** Reviewers watch one cut, inspect time-coded notes, resolve them, and decide whether the cut is ready. The footage gets the widest column and the decision stays pinned in the top bar.
- **Direction and tokens.** Screening-room dark (`#0A0B0E` canvas, `#111318` panels), readable ink, tabular mono timecodes, and one amber accent reserved for the playhead, timeline pins, and open notes.
- **Composition.** Full-height split: `1fr` footage + filmstrip timeline + 3 cut versions beside a `400px` notes rail. Below `1000px`, notes stack cleanly beneath the cuts.
- **Behavior and stack.** Native `<video>` + `<input type="range">` scrubber + frame-strip timeline with clickable avatar pins. Check that every pin seeks, approval unlocks only when open notes reach zero, and each cut keeps its own draft and decision.

## Non-negotiable quality floor (works across every AI agent)

Apply these checks before finishing, regardless of model or framework. If any check fails, fix it before presenting the result:

1. **First-fold priority.** The primary workspace, product, or decision appears above the fold at `1280×800`. Never bury the real tool under a decorative gradient hero banner or filler KPI cards.
2. **One focal accent, real contrast.** Keep `>= 90%` of surfaces calm and neutral; reserve the accent for active state, primary action, or live focal data. Check text contrast (`>= 4.5:1` body, `>= 3:1` UI controls) in every state including disabled and hover.
3. **No template slop.** Ban purple/pink SaaS hero gradients, buzzword filler (*"Supercharge"*, *"Next-Gen"*), emojis inside `<button>` or `<nav>`, three identical rounded icon cards, and `animate-pulse` on static badges.
4. **Domain-specific mechanics.** Give each tool the real control its domain expects (filmstrip scrubber + timeline pins for video review, seat counts + waitlist recovery for booking, synced highlighting for transcripts) — never bare unstyled browser defaults.
5. **Interactive & media integrity.** Every visible button, filter, tab, form, and media player must work with real feedback (disabled states explain *why*, empty/sold-out states offer a next step, and video/image assets load cleanly with graceful fallback).
6. **Accessible ergonomics.** Minimum `40–44px` touch/click targets, visible `:focus-visible` rings, `tabular-nums` on dynamic counters/timecodes/prices, `@media (prefers-reduced-motion: reduce)`, and `@media (prefers-reduced-transparency: reduce)` whenever blur is used.
7. **Render & inspect.** Verify desktop (`1280–1440px`) and mobile (`390px`) widths for zero horizontal overflow, zero overlapping labels, and zero broken media.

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
