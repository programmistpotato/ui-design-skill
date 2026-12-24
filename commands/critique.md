---
description: Measure and score a page like a senior designer, then fix it until it passes
argument-hint: "<url or file to review>"
---

Critique $ARGUMENTS with the UI Design Skill, following `${CLAUDE_PLUGIN_ROOT}/references/critique.md`.

1. **Measure.** Run `node "${CLAUDE_PLUGIN_ROOT}/scripts/audit_page.mjs" <url-or-file> shots --strict`. It writes `shots/audit.md`, `audit.json` and the pictures the report lists.
2. **Look first.** Open `desktop.png` and `mobile.png` before reading the report. Write down the first thing you see, what the product is, and the next step.
3. **Score** Focus, Hierarchy, Type, Colour, Space, Imagery and depth, Detail, States, Motion and Distinct, from 1 to 5, using the anchors. Apply the caps that the report prints. Name the evidence for every score below 4 and for every 5.
4. **Fix** every FAIL at its cause, then the two lowest scores, in the code.
5. **Measure again** with `--baseline shots/audit.json` until no FAIL is left.
6. **Report** in the format from `references/critique.md`: the verdict, the first look, the scores before and after with the caps applied, what was fixed, and what could not be verified.

Done means no FAIL, no score below 4, and at least 40 of 50.
