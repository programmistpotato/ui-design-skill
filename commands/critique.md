---
description: Measure and score a page like a senior designer, then fix it until it passes
argument-hint: "<url or file to review>"
---

Critique $ARGUMENTS with the UI Design Skill, following `references/critique.md`.

1. **Measure.** Run `node scripts/audit_page.mjs <url-or-file> shots`. It writes `shots/audit.md`, `audit.json`, `desktop.png`, `mobile.png` and `*-annotated.png`.
2. **Look first.** Open `desktop.png` and `mobile.png` before reading the report. Write down the first thing you see, what the product is, and the next step.
3. **Score** Focus, Hierarchy, Type, Colour, Space, Imagery and depth, Detail, States, Motion and Distinct, from 1 to 5, using the anchors. Apply the caps that the measurements set. Name the evidence for every score below 4 and for every 5.
4. **Fix** every FAIL, then the two lowest scores, in the code. If the source is available, also run `python3 scripts/audit_design_craft.py <path> --strict`.
5. **Measure again** with `--baseline shots/audit.json`. Repeat once if a FAIL remains.
6. **Report** in the format from `references/critique.md`: the verdict, the first look, the scores before and after with the caps applied, what was fixed, and what could not be verified.

Done means no FAIL, no score below 4, and at least 40 of 50.
