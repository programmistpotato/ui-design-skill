# Examples

Three complete, interactive designs built with the skill. Plain HTML, no dependencies, no build step. Each opens with its `<design-lock>` and lists which [patterns](../skills/craft-patterns/SKILL.md) it uses.

```bash
open examples/finance-dashboard.html
python3 scripts/audit_design_craft.py examples --strict     # 100/100 on all three
```

| Example | Recipe | Patterns | Try |
| :--- | :--- | :--- | :--- |
| [finance-dashboard.html](./finance-dashboard.html) | Finance | P1 P3 P4 P5 P6 P7 P9 | Switch Quarter/Year; hover or tab onto a bar for its tooltip |
| [plant-care-mobile.html](./plant-care-mobile.html) | Productivity | P2 P5 P6 P8 P10 P11 | Mark tasks done; tap a dock tab; pick a day; select a bar |
| [meeting-transcript.html](./meeting-transcript.html) | AI assistant | P4 P9 P11 P12 | Press Play or Space; click any line or the waveform; arrow keys seek |

## What to notice

**Finance dashboard.** The shell is `30px` with `10px` padding, so the canvas inside is `20px`. The hero gradient ends in the canvas colour, so cards pull up over it without a seam. Every amount has dimmed cents; every delta is a tinted pill; the forecast month is hatched, not coloured.

**Plant care.** One hue family per card (sage, lilac, blush), but every action button is the same near-black. The headline mixes weights in a single sentence. The dock expands only its active tab, and the day and bar selections use the same near-black as primary actions.

**Meeting transcript.** Weight never changes between lines; only colour does, so nothing reflows when playback advances. The waveform is the only dark object, and it floats. Reduced motion disables auto-scroll animation and bar growth.

## Using them

* Copy the `<design-lock>` comment first, then change tokens to your brand.
* Keep the structure (nesting, unequal cards, one focal beat), not the colours.
* If you adopt a pattern, keep its accessibility parts: focus rings, labels on icon-only buttons, `aria-pressed` on toggles, `prefers-reduced-motion`.

These are original designs informed by [the reference study](../references/reference-analysis.md). They are not reproductions of any shot.
