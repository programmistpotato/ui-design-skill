---
description: Build a new screen, page or app that looks designed, not generated
argument-hint: "<what to build, who it is for, one constraint>"
---

Build this with the UI Design Skill: $ARGUMENTS

1. Read `SKILL.md` and follow its workflow. Read the brief, then choose a named direction with `skills/visual-directions/SKILL.md` (the house taste first, different from the last project).
2. Start from finished parts: run `python3 scripts/new_page.py <out> --direction <id> --layout <split|bento|stage|mosaic|dashboard>` (add `--react` for React), or copy `templates/ui-kit/` and a layout from `references/compositions.md`. For Tailwind or shadcn/ui projects use `tokens/tailwind.css` or `tokens/shadcn.css`.
3. Replace every placeholder with the product's own words, data and imagery, and add one signature detail that belongs to this product.
4. Use modern platform features where they help (`references/modern-web.md`): view transitions, scroll-driven animation, container queries, `@starting-style`.
5. Render it, run `node scripts/audit_page.mjs <url> shots`, look at the screenshots, and score the page with `references/critique.md`, applying the caps the measurements set. Fix every FAIL and the two weakest points, then run again with `--baseline shots/audit.json`. Done means no FAIL, nothing below 4, and at least 40 of 50. Use the `design-critic` agent for an outside view.
6. Report the direction, what you verified and the final scores in one line each.
