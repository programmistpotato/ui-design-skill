---
description: Find the UI mistakes on a page and fix them until none are left
argument-hint: "<url or file to check>"
---

Check $ARGUMENTS for UI mistakes and fix them, following the self-check in `SKILL.md` of the UI Design Skill (`${CLAUDE_PLUGIN_ROOT}/SKILL.md`).

1. **Run** `node "${CLAUDE_PLUGIN_ROOT}/scripts/audit_page.mjs" <url-or-file> shots --strict` from the project folder. Start the dev server first if the project needs one. With no argument, check the page you changed last.
2. **Look** at `desktop-annotated.png`, `mobile-annotated.png` and the other pictures the report lists. Answer its four questions and add any mistake you can see that the list does not mention.
3. **Fix** every FAIL at its cause, then every WARN that is not a deliberate choice. `${CLAUDE_PLUGIN_ROOT}/references/ui-errors.md` explains each rule. Keep the look of the page; this is a repair, not a redesign.
4. **Run again** with `--baseline shots/audit.json` until no FAIL is left and nothing new has appeared.
5. **Report** what was found, what was fixed, which warnings stay and why, and what could not be checked.
