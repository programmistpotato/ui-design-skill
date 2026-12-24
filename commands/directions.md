---
description: Recommend three visual directions for a product and show how each would look
argument-hint: "<product or brief>"
---

For $ARGUMENTS, pick three directions from `skills/visual-directions/SKILL.md` (in `${CLAUDE_PLUGIN_ROOT}`) that fit the domain but feel different (start with the house taste). For each give: the direction and accent from `references/direction-library.md`, the hero composition from `references/compositions.md`, the font, and one signature detail that belongs to this product. Then recommend one and say why in two sentences.

If the user wants to see them, generate each with `python3 "${CLAUDE_PLUGIN_ROOT}/scripts/new_page.py" <dir>/<id> --direction <id> --layout <layout>` and capture them with `"${CLAUDE_PLUGIN_ROOT}/scripts/screenshot.sh"`.
