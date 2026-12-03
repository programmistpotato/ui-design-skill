# 02. Foundations & Design Tokens: Colors, Typography, Grid & Materials

Use these exact values to achieve 1:1 visual parity with Apple's native frameworks and Apple.com. Ready-to-import token files live in [`resources/apple-tokens.css`](../resources/apple-tokens.css), [`resources/apple-tailwind.css`](../resources/apple-tailwind.css), and [`resources/apple-tokens.json`](../resources/apple-tokens.json).

---

## 1. Typography (`SF Pro`, `SF Pro Rounded`, `SF Mono`, `New York`)

### Apple System Typefaces & Optical Sizing
* **Primary UI (`San Francisco`):** `SF Pro` dynamically adjusts glyph proportions and tracking by optical size:
  * **SF Pro Text ($\le 19\,\text{pt}$):** Slightly looser tracking and open apertures for effortless paragraph and list legibility.
  * **SF Pro Display ($\ge 20\,\text{pt}$):** Tighter negative tracking (`-0.015em` to `-0.025em`) so large titles look cohesive and sculptural.
* **`SF Pro Rounded`:** Used for friendly metrics, `Clock`, `Fitness` counters, and playful display moments.
* **`SF Mono` & `tabular-nums`:** Always set `font-variant-numeric: tabular-nums` (SwiftUI `.monospacedDigit()`) on timers, prices, percentages, and table columns so digits never jitter horizontally.
* **`New York`:** Apple's serif face for editorial reading (`Apple Books`, `Apple News`, pull quotes).

### Web Font Stack
```css
--apple-font-sans: -apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", "Helvetica Neue", Arial, sans-serif;
--apple-font-rounded: "SF Pro Rounded", ui-rounded, -apple-system, BlinkMacSystemFont, sans-serif;
--apple-font-mono: "SF Mono", ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
--apple-font-serif: "New York", ui-serif, Georgia, serif;
```
> Always enable `-webkit-font-smoothing: antialiased; -moz-osx-font-smoothing: grayscale;` so Medium/Semibold weights match native macOS/iOS rendering.

### iOS / iPadOS Dynamic Type Scale (Default Size)

| HIG Text Style | Size | Weight | Line Height | Tracking | Typical Role |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Large Title** | `34 pt` | Bold (`700`) / Regular | `41 pt` | `-0.025em` (`-0.85px`) | Top-level screen title before scroll |
| **Title 1** | `28 pt` | Bold (`700`) | `34 pt` | `-0.020em` (`-0.55px`) | Major section & editorial card titles |
| **Title 2** | `22 pt` | Bold (`700`) | `28 pt` | `-0.015em` (`-0.33px`) | Subsection headers, sheet titles |
| **Title 3** | `20 pt` | Semibold (`600`) | `25 pt` | `-0.012em` (`-0.24px`) | Card headers, list group headers |
| **Headline** | `17 pt` | Semibold (`600`) | `22 pt` | `-0.024em` (`-0.41px`) | Inline `NavBar` title, emphasized row titles |
| **Body** | `17 pt` | Regular (`400`) | `22 pt` | `-0.024em` (`-0.41px`) | Primary body copy, list rows |
| **Callout** | `16 pt` | Regular (`400`) | `21 pt` | `-0.020em` (`-0.32px`) | Secondary descriptions, callout boxes |
| **Subheadline** | `15 pt` | Regular (`400`) | `20 pt` | `-0.016em` (`-0.24px`) | Supporting subtitles, metadata |
| **Footnote** | `13 pt` | Regular (`400`) | `18 pt` | `-0.006em` (`-0.08px`) | `Inset Grouped` section headers/footers, timestamps |
| **Caption 1** | `12 pt` | Regular (`400`) | `16 pt` | `0em` | Chart axes, compact tags |
| **Caption 2** | `11 pt` | Regular (`400`) | `13 pt` | `+0.006em` (`+0.07px`) | Minimum iOS size! Tab badges, micro labels |

### Cross-Platform Typography Differences

| Platform | Default `Body` | Minimum Legible | `Large Title` / Hero | Key Adjustment |
| :--- | :--- | :--- | :--- | :--- |
| **macOS** | `13 pt` (`16 pt` LH) | `10 pt` | `26 pt` (`32 pt` LH) | Higher density for desktop cursor & ~60cm viewing distance |
| **visionOS** | `17 pt` (`22 pt` LH) | `12 pt` | `29 pt` (`36 pt` LH) | Bump weight one step (`Medium` body, `Bold` titles) + wider tracking for glass legibility |
| **watchOS** | `16–17 pt` | `12 pt` | `24–30 pt` | High contrast on `#000000`, `SF Pro Rounded` numerals |
| **tvOS** | `29 pt` (`36 pt` LH) | `23 pt` | `76 pt` (`96 pt` LH) | Tuned for 10-foot (3m) living room viewing |
| **Apple.com Web** | `17 px` (`25 px` LH) | `12 px` | `56–80 px` (`1.05` LH, `-0.028em`) | Dramatic scale contrast between Hero Display and `17px` prose |

---

## 2. Semantic Color System (Light, Dark & Elevated Dark)

Apple colors are **semantic tokens**, not static paint swatches — they adapt automatically across Light Mode, Dark Mode, High Contrast, and Display P3 wide color gamut.

### Surface & Background Tokens

| HIG Token | Light Mode | Dark Mode (Base) | Dark Mode (Elevated / Sheet) | Usage |
| :--- | :--- | :--- | :--- | :--- |
| `systemBackground` | `#FFFFFF` | `#000000` | `#1C1C1E` | Primary flat canvas (`Notes`, `Mail`, reading view) |
| `secondarySystemBackground` | `#F2F2F7` | `#1C1C1E` | `#2C2C2E` | Secondary panels, inset search, grouped containers |
| `tertiarySystemBackground` | `#FFFFFF` | `#2C2C2E` | `#3A3A3C` | Nested modules inside secondary containers |
| `systemGroupedBackground` | `#F2F2F7` | `#000000` | `#1C1C1E` | Backdrop behind `Inset Grouped` lists (`Settings`, `Health`) |
| `secondarySystemGroupedBackground` | `#FFFFFF` | `#1C1C1E` | `#2C2C2E` | Rounded white/charcoal card sections in grouped lists |
| `tertiarySystemGroupedBackground` | `#F2F2F7` | `#2C2C2E` | `#3A3A3C` | Nested pills inside grouped cards |

> **Apple's Dark Mode Elevation Law:** Closer surfaces (such as modal `Sheets` or `Popovers`) become **lighter**, not darker (`#000000` -> `#1C1C1E` -> `#2C2C2E` -> `#3A3A3C`). Drop shadows vanish into pure black, so luminance + subtle `1px rgba(255,255,255,0.08)` borders define depth.

### Label, Fill & Separator Tokens

| HIG Token | Light Mode | Dark Mode | Usage |
| :--- | :--- | :--- | :--- |
| `label` | `#000000` *(Web: `#1D1D1F`)* | `#FFFFFF` | Headings and primary text |
| `secondaryLabel` | `rgba(60, 60, 67, 0.60)` | `rgba(235, 235, 245, 0.60)` | Subtitles, trailing list values, section headers |
| `tertiaryLabel` | `rgba(60, 60, 67, 0.30)` | `rgba(235, 235, 245, 0.30)` | Placeholders, disclosure chevrons `>`, disabled text |
| `quaternaryLabel` | `rgba(60, 60, 67, 0.18)` | `rgba(235, 235, 245, 0.18)` | Watermarks, subtle decorative dividers |
| `systemFill` | `rgba(120, 120, 128, 0.20)` | `rgba(120, 120, 128, 0.36)` | Close `(x)` buttons, prominent control fills |
| `secondarySystemFill` | `rgba(120, 120, 128, 0.16)` | `rgba(120, 120, 128, 0.32)` | Segmented control tracks, secondary fills |
| `tertiarySystemFill` | `rgba(118, 118, 128, 0.12)` | `rgba(118, 118, 128, 0.24)` | Search bar background, inactive nested pills |
| `quaternarySystemFill` | `rgba(116, 116, 128, 0.08)` | `rgba(118, 118, 128, 0.18)` | Subtle chart tracks and hover washes |
| `separator` | `rgba(60, 60, 67, 0.29)` | `rgba(84, 84, 88, 0.65)` | `0.5pt` hairline dividers |
| `opaqueSeparator` | `#C6C6C8` | `#38383A` | Non-translucent sticky dividers |

### All 12 Official Apple System Colors

| Color | Light Hex | Light RGB | Dark Hex | Dark RGB | Signature Apple Role |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Red** | `#FF3B30` | `255, 59, 48` | `#FF453A` | `255, 69, 58` | Destructive actions, errors, `Calendar` accent |
| **Orange** | `#FF9500` | `255, 149, 0` | `#FF9F0A` | `255, 159, 10` | Warnings, `Clock` timers, `Notes` folders |
| **Yellow** | `#FFCC00` | `255, 204, 0` | `#FFD60A` | `255, 214, 10` | Favorites, highlights, `Notes` accent |
| **Green** | `#34C759` | `52, 199, 89` | `#30D158` | `48, 209, 88` | Active toggles, success, `Phone` / `Messages` SMS |
| **Mint** | `#00C7BE` | `0, 199, 190` | `#63E6E2` | `99, 230, 226` | Fresh tags, wellness |
| **Teal** | `#30B0C7` | `48, 176, 199` | `#40C8E0` | `64, 200, 224` | Subcategories, sleep/data accents |
| **Cyan** | `#32ADE6` | `50, 173, 230` | `#64D2FF` | `100, 210, 255` | `Weather` sky, home accessories |
| **Blue** | `#007AFF` | `0, 122, 255` | `#0A84FF` | `10, 132, 255` | **Default System Tint**, links, `iMessage`, `Safari` |
| **Indigo** | `#5856D6` | `88, 86, 214` | `#5E5CE6` | `94, 92, 230` | `Screen Time`, `Journal`, system intelligence |
| **Purple** | `#AF52DE` | `175, 82, 222` | `#BF5AF2` | `191, 90, 242` | `Podcasts`, creative modes |
| **Pink** | `#FF2D55` | `255, 45, 85` | `#FF375F` | `255, 55, 95` | `Apple Music`, `Health` heart |
| **Brown** | `#A2845E` | `162, 132, 94` | `#AC8E68` | `172, 142, 104` | Warm categories, leather/wood accents |

### System Gray Ramp (`Gray 1–6`)

| Step | Light Hex | Dark Hex | Typical Role |
| :--- | :--- | :--- | :--- |
| **Gray 1** | `#8E8E93` | `#8E8E93` | Secondary icons, inactive tab glyphs |
| **Gray 2** | `#AEAEB2` | `#636366` | Subtle borders, secondary badges |
| **Gray 3** | `#C7C7CC` | `#48484A` | Disabled states, slider tracks |
| **Gray 4** | `#D1D1D6` | `#3A3A3C` | Hairline borders, control outlines |
| **Gray 5** | `#E5E5EA` | `#2C2C2E` | Off switch track, incoming chat bubble |
| **Gray 6** | `#F2F2F7` | `#1C1C1E` | Grouped canvas / dark elevated surface |

### Apple.com Web Palette
* **Light Section Canvas:** `#F5F5F7` (makes `#FFFFFF` Bento cards pop cleanly without heavy shadows)
* **Primary Ink (Light):** `#1D1D1F` (softer than `#000000` on Retina displays)
* **Secondary Ink:** `#6E6E73` (on light `#F5F5F7`) · `#86868B` (on `#000000` or `#FFFFFF`)
* **Primary CTA Blue:** `#0071E3` (Light) / `#2997FF` (Dark / Pro sections)
* **Pro Dark Section:** `#000000` background + `#161617` Bento tiles + `#F5F5F7` headlines

> **The 1-Accent Rule:** Pick **one** `Key Color` per app (`#FF9500` for `Notes`, `#FF2D55` for `Music`, `#007AFF` default). Reserve Red and Green strictly for semantic meaning (destructive / active success).

---

## 3. Materials & `Liquid Glass`

| Material | CSS / SwiftUI Implementation | Proper Usage |
| :--- | :--- | :--- |
| **Liquid Glass Regular** | `-webkit-backdrop-filter: blur(24px) saturate(180%); backdrop-filter: blur(24px) saturate(180%);` + `rgba(255,255,255,0.72)` (Light) / `rgba(34,34,38,0.72)` (Dark) + top `1px` specular inset | Floating `Tab Bar`, `Navigation Bar` capsules, `Toolbar` pills, `Mini-Player` |
| **Liquid Glass Clear** | Higher transparency (`rgba(255,255,255,0.28)`) + subtle text shadow | Small floating controls strictly over rich photography, maps, or video |
| **Black Glass (`WWDC 2026`)** | Smoked `rgba(18,18,20,0.82)` + `blur(28px) saturate(160%)` + subtle top highlight | Dark-first pro apps, media players, high-contrast toolbars |
| **Classic Vibrancy Blur** | `.ultraThinMaterial` / `.thinMaterial` / `.regularMaterial` | `macOS Sidebar`, sticky `Apple.com` local product bar |

---

## 4. Grid, Squircles, Concentricity & Shadows

* **Spacing Grid:** `8 pt` macro rhythm (`8, 16, 24, 32, 40, 48`) with `4 pt` micro increments (`4, 12, 20`) inside compact components.
* **Squircle (G2 Continuous Curvature):** Corners transition smoothly from straight edges without an abrupt geometric seam.
  * **SwiftUI:** `.clipShape(.rect(cornerRadius: 24, style: .continuous))` or `ConcentricRectangle`
  * **Figma:** `Corner Smoothing = 60%`
  * **CSS:** Use balanced `border-radius` + concentric math; apply `corner-shape: squircle` where supported.
* **Concentricity Formula:**
  $$R_{\text{inner}} = \max(0,\ R_{\text{outer}} - \text{padding})$$
  * *Worked Example:* If a Bento card has `border-radius: 28px` and `padding: 16px`, an inner container inside it should have `border-radius: 12px` (`28 - 16 = 12`).
* **Shadows:**
  * **Light Mode:** Always pair a soft ambient shadow (`0 8px 24px rgba(0,0,0,0.06)`) with a tight contact shadow (`0 1px 3px rgba(0,0,0,0.04)`) and a `0.5px` border (`rgba(0,0,0,0.05)`).
  * **Dark Mode:** Replace drop shadows with luminance elevation + `1px solid rgba(255,255,255,0.08)`.
