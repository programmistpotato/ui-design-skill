---
description: Score a page like a senior designer and fix the two weakest points
argument-hint: "<url or file to review>"
---

Critique $ARGUMENTS with the UI Design Skill.

1. Capture it: `scripts/screenshot.sh <url> shots` (desktop 1440 and phone 390). Open both images.
2. Score 1–5 on Focus, Hierarchy, Type, Colour, Space, Imagery and depth, Detail, States, Motion and Distinct, using the table in `skills/craft-polish/SKILL.md`. Name the evidence for every score below 4.
3. Check the template tells in `skills/anti-ai-slop/SKILL.md` and run `python3 scripts/audit_design_craft.py <path> --strict` on the source.
4. Fix the two lowest scores in the code, capture again and re-score. Stop after two passes and report before and after scores.
