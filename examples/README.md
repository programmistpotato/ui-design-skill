# Examples

Three before/after pairs. Each `before.html` is the kind of output an agent produces without constraints; each `after.html` applies the skills. Both are standalone files with no build step and no dependencies.

```bash
open examples/01-landing-hero/after.html
python3 scripts/audit_design_craft.py examples/*/after.html --strict
```

| Pair | Problem it demonstrates | Skills applied |
| :--- | :--- | :--- |
| [01 · Landing hero](./01-landing-hero/) | Gradient background, buzzword copy, three identical emoji cards | [anti-ai-slop](../skills/anti-ai-slop/SKILL.md), [craft-typography](../skills/craft-typography/SKILL.md), [craft-layout](../skills/craft-layout/SKILL.md) |
| [02 · Destructive dialog](./02-destructive-dialog/) | "Are you sure? Yes / No", stripped focus ring, blur on a content surface | [craft-accessibility-writing](../skills/craft-accessibility-writing/SKILL.md), [craft-surfaces](../skills/craft-surfaces/SKILL.md), [craft-motion](../skills/craft-motion/SKILL.md) |
| [03 · Metrics card](./03-metrics-card/) | Proportional digits, heavy shadow, equal radii, pulsing delta | [craft-typography](../skills/craft-typography/SKILL.md), [craft-surfaces](../skills/craft-surfaces/SKILL.md) |

## What changed, and why

### 01 · Landing hero

| Before | After | Rule |
| :--- | :--- | :--- |
| `linear-gradient(135deg, #6d28d9, #db2777, #06b6d4)` | Warm paper `#F6F3EE`, one accent `#1B56FF` | Neutral canvas, one accent |
| "Supercharge Your Workflow With Next-Gen Invoicing" | "Send the invoice before the project ends." | Concrete outcome, no buzzwords |
| Three equal cards with emoji icons | Hairline ledger rows with a mono metric each | Break 3-card monotony |
| `Inter` at default tracking | Serif display at `-0.025em`, sans body, mono labels | Type pairing |
| `transition: all .3s linear`, `scale(1.1)` on hover | `180ms cubic-bezier(0.2, 0.8, 0.2, 1)`, `translateY(-1px)`, `scale(0.97)` on press | Eased, restrained motion |
| `outline: none` | `:focus-visible` ring, `44px` min target | Keyboard access |

### 02 · Destructive dialog

| Before | After | Rule |
| :--- | :--- | :--- |
| "Are you sure?" with **No / Yes** | "Delete “Q3 Roadmap”?" with **Cancel / Delete project** | Name the object and the verb |
| Generic warning, no consequence | States what is lost: 42 tasks, 6 members, not restorable | Say what happens |
| `backdrop-filter` on the dialog body | Opaque surface with a hairline ring | Blur only on floating chrome |
| Same `12px` radius on card and buttons | `18px` outer, `8px` padding, `10px` inner | Concentric radii |
| Destructive button first, no default focus | Cancel is focused by default | Safe default |

### 03 · Metrics card

| Before | After | Rule |
| :--- | :--- | :--- |
| Proportional digits in a right-hand column | `font-variant-numeric: tabular-nums`, right-aligned | Numbers line up |
| `box-shadow: 0 20px 40px rgba(0,0,0,.4)` | `1px` hairline, no shadow | Quiet surface |
| `animate-pulse` on the delta | Static delta with a comparison label | No decorative motion |
| Emoji in the title | Plain text label, mono period stamp | No emoji as icons |
| Row `scale(1.05)` on hover | Background tint only | Reserve motion for controls |

The "After" files are not meant to be a house style. Swap the palette, typefaces and radii for your own product; keep the structure of the decisions.
