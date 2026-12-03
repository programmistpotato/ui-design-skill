---
name: craft-layout
description: >-
  Enforces spatial layout craft: breaking 3-card monotony via CSSDA open-stage
  and Dribbble asymmetric grids, 4/8px proximity grouping, 44px touch targets,
  modality ladder, and CLS safety. Use when structuring layouts or navigation.
  Skip for color or motion.
---

# Craft: Layout, Proximity & Asymmetric Rhythm

Group meaning by **proximity and whitespace**, vary structural rhythm across sections, and enforce ergonomic hitboxes.

* **Owns:** Section rhythm, `4/8px` proximity scale, `44px`/`32px` hit targets, modality ladder, CLS & flex resilience.
* **Defer:** Radius math -> [craft-surfaces](../craft-surfaces/SKILL.md); Text sizing -> [craft-typography](../craft-typography/SKILL.md).

---

## 1. Break 3-Card Monotony & Group by Proximity

* **Vary Section Architecture:** Never stack identical 3-column card rows down a page. Mix **open-stage negative space** (CSSDA `premotio` pattern), **asymmetric `7/5` editorial splits**, **structured hairline ledgers**, and **Bento showcase grids**.
* **Proximity Rule (`4px / 8px`):** $\text{Internal Padding} \le \text{Sibling Gap} < \text{Section Gap}$ (`4–8px` tight pair, `12–16px` sibling cards/fields, `24–48px` distinct sections).
* **One Primary CTA Per Region:** Demote secondary actions to ghost/text links.

## 2. Hit Targets, Modality Ladder & Stability

* **Hitboxes:** `44 x 44px` minimum on touch/mobile web (`32 x 32px` dense desktop). Expand small `16–20px` icons with padding or `::after { inset: -10px; }`.
* **Modality Ladder (lightest first):** `Inline Edit -> Popover -> Sheet/Drawer -> Modal Dialog -> Blocking Alert`.
* **Stability:** Reserve `aspect-ratio` / skeleton heights (zero CLS), add `min-width: 0` on flex text containers, pad fixed bars with `env(safe-area-inset-*)`, cap mobile bottom nav at `3–5` items.

| Ban | Replace With |
| :--- | :--- |
| Repeating 3 identical `rounded-xl` cards | Open-stage hero + asymmetric `7/5` or hairline spec grid |
| Wrapping every form field in heavy borders | `24px` section gaps + `12px` field gaps on clean canvas |
| Fixed `height: 28px` buttons clipping on zoom | `min-height: 44px` (touch) / `32px` (desktop) + flex wrap |

## 3. Spacing Scale and Grid

| Token | px | Use |
| :--- | :--- | :--- |
| `--s-1` | 4 | Icon to label, tight pairs |
| `--s-2` | 8 | Inside chips, between related lines |
| `--s-3` | 12 | Between fields, list rows |
| `--s-4` | 16 | Card gaps, card padding (mobile) |
| `--s-5` | 24 | Card padding (desktop) |
| `--s-6` | 40 | Between groups inside a section |
| `--s-7` | 80 | Between sections |

* **Grid:** 12 columns, `16px` gaps, `1120–1240px` max width, `24px` side padding. Typical splits: `7/5`, `8/4`, `4/4/4` only for truly equal items.
* **Rule of thumb:** if two things belong together, the gap between them is smaller than the gap around them. If you cannot tell, the spacing is wrong.
