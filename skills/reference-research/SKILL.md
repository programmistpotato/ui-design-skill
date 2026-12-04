---
name: reference-research
description: >-
  Find, inspect, and adapt Dribbble shots and user-supplied visual references for
  a new interface, substantial redesign, or reference study. Turn observed
  layout and interaction cues into design decisions and verification steps.
---

# Reference Research

Start with what the user needs to do, the type of screen, and the platform. For an existing interface, look at its current flow and design system first. If the user supplies references or names a particular site, prioritize those sources.

## Find the right shots

1. **Search for a design decision.** Combine the domain, screen type, and control or workflow. Try `site:dribbble.com/shots inventory dashboard low stock table` in web search or `inventory dashboard low stock` in [Dribbble search](https://dribbble.com/search/inventory-dashboard). For booking, try `site:dribbble.com/shots appointment booking date time selection mobile`. Use the real task words such as `reorder`, `available times`, or `time-coded comments`.
2. **Broaden one part at a time.** If the exact domain is sparse, keep the same interaction and find it in an adjacent domain. A studio booking flow can learn from a clinic time picker, while its homepage may need cues from a hospitality site.
3. **Shortlist by usefulness.** Two or three shots are usually enough. Prefer a comparable screen for hierarchy and a second example that answers a specific question about density, a control, or motion.

## Inspect and verify

- Open the original `dribbble.com/shots/…` page and inspect the public image or video, including any relevant detail frames. Use the author’s caption for context and keep the original shot URL with the observation.
- If a text reader omits the media, try a rendered browser or image search by shot title and ID. Check that the image leads back to the same shot. Limit thumbnail observations to details that are actually legible.
- Separate what the preview shows from what the description says. A static image can establish composition, typography, and visible control states. Use visible video frames or an accessible demo to discuss motion or interaction, and test the behavior separately in your own work.
- If a preview is unavailable, state what you could inspect. When the visual matters, look for another relevant shot or use a screenshot provided by the user. When browsing is unavailable or out of scope, work from local screens, supplied materials, or the [reference study](../../references/reference-analysis.md) and label any catalog cues as prior notes.

## Translate evidence into a design

For each retained shot, write a short line in the design lock. Keep links in the design notes or handoff. Put research notes inside the interface only if they serve that interface.

```text
Shot and direct URL → observed cue → adaptation for this task → how to verify it
```

Decide the hierarchy, density, and primary action before palette or motion. Build an original composition with the product’s tokens, content, and assets. Carry over the principle, such as a date-specific slot group or a filter beside its results. Let the brief decide what goes into the page and use the [quality checks](../../SKILL.md#quality-checks) to test the result.

## Worked example

**Brief.** Design a desktop inventory screen so warehouse staff can find a low-stock item and start a reorder.

| Shot | Observed cue | Adaptation and check |
| :--- | :--- | :--- |
| [Inventory Management Web App](https://dribbble.com/shots/24035580-Inventory-Management-Web-App) | Search and stock filters sit above the table, and stock warnings appear beside quantities. | Put the **Low stock** filter above the reorder queue. Show quantity and threshold together. Filter the list, confirm only matching rows remain, and test clearing a filter with zero results. |
| [Circle Stop](https://dribbble.com/shots/23133555-Circle-Stop-Your-whole-inventory-is-here) | Quantity controls are placed in the rows they affect. | Put **Review reorder** on the affected row and show the SKU in the confirmation. Open it from the keyboard, cancel, and check that focus returns to that row. |

The inventory brief calls for a working queue. Give it the most room on desktop and keep each item’s name, stock, and reorder action together on narrow screens.
