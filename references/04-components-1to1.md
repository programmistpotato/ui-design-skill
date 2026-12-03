# 04. 1:1 Component Anatomy & Specifications

Exact proportions, padding, radii, states, and micro-details for every core Apple building block.

---

## 1. `Inset Grouped List` (1:1 `Settings` Anatomy)

Apple's gold standard for preferences, profiles, forms, and structured menus.

```text
  <-16pt->  ACCOUNT & SYNC                         (13pt Footnote, uppercase, secondaryLabel)
  +----------------------------------------------+  radius: 20-22pt (iOS 26) / 10-12pt (classic)
  |  [Icon]  Notifications              On    >  |  min-height: 44pt; badge: 29x29pt, radius 6.5pt
  |          ----------------------------------- |  0.5pt hairline; LEFT INSET = 60pt (aligned with text!)
  |  [Icon]  iCloud Sync                   (  o) |  Switch: 51x31pt
  +----------------------------------------------+
  <-16pt->  Changes sync automatically across devices.   (13pt Footnote, secondaryLabel)
```

### Exact Rules
1. **Outer Screen Margin:** `16 pt` leading and trailing.
2. **Row Padding & Min Height:** `16 pt` horizontal padding, `10-12 pt` vertical padding, **`44 pt` minimum row height**.
3. **Leading Icon Badge:** **`29 x 29 pt`** continuous squircle (`6.5-7 pt` radius) filled with a solid/gradient Apple system color and a crisp white `~16-17 pt` `SF Symbol`.
4. **Hairline Separator Inset:** `0.5 pt` (`1px` hairline) starting at **`60 pt` from the left edge of the card** (`16 + 29 + 15 = 60`), aligned directly beneath the text label — never under the icon, and **omitted on the final row**.
5. **Trailing Accessories:**
   * `secondaryLabel` value (`17 pt`) + `chevron.right` (`13 pt Semibold`, `tertiaryLabel`, `8 pt` gap).
   * Or `Switch` (`51 x 31 pt`).
   * Or single-selection `checkmark` (`Tint Color`).
6. **Swipe Actions:** Leading swipe (Pin / Mark Read in Blue/Orange); Trailing swipe (Archive in Indigo/Purple, Delete in Red `#FF3B30`). Full-swipe triggers the outermost action with haptic feedback.

---

## 2. Buttons (5 Official Styles & Hierarchy)

Never place two competing `Filled` primary buttons side by side. Use this strict visual weight hierarchy:

| Style | Visual Spec | Role |
| :--- | :--- | :--- |
| **Plain (Borderless)** | Text or icon in `Tint` (`#007AFF`) | Cancel, Edit, Back, inline navigation links |
| **Gray** | `Tint` or `label` text on `tertiarySystemFill` (`rgba(118,118,128,0.12)`) | Secondary actions, card utilities, quiet CTAs |
| **Tinted** | `Tint` text on `12-15%` translucent `Tint` fill | Prominent secondary actions (`Get` in `App Store`, `Add`) |
| **Filled** | Pure `#FFFFFF` text on solid `Tint` fill | **One primary CTA per view** (`Continue`, `Buy`, `Pay`) |
| **Liquid Glass** | Text/icon inside floating `.regular` or `.clear` glass capsule | Floating `Nav Bar` / `Toolbar` / media overlay buttons |

* **Shapes:** `Capsule` (`border-radius: 9999px` — standard in iOS 26+ and `Apple.com`) or `Continuous Rounded` (`14 pt` for full-width sheet CTAs).
* **Control Sizes:** `Small` (`28-32 pt` height, e.g. `Get` pill), `Regular` (`36-40 pt`), `Large` (`50 pt` full-width primary CTA, `17 pt Semibold`).
* **Pressed State:** Immediate subtle scale (`0.96`) + slight opacity shift (`0.75-0.88`) driven by `.snappy` spring.

---

## 3. Core Input & Selection Controls

### `Toggle / Switch` (iOS)
* **Dimensions:** **`51 x 31 pt`** pill; white circular thumb **`27 x 27 pt`** (`2 pt` inset from track edge).
* **Colors:** Off = `rgba(120,120,128,0.20)` / `Gray 5`; On = `#34C759` (Light) / `#30D158` (Dark).
* **Micro-Interaction:** On press-and-hold, the thumb elongates slightly horizontally (`27pt -> 33pt`) before snapping across.

### `Segmented Control`
* **Track:** `32-36 pt` height, `tertiarySystemFill`, `2-3 pt` inner padding, `9 pt` radius (or `Capsule` in iOS 26).
* **Active Thumb:** Solid `#FFFFFF` (Light) / `#636366` (Dark) pill with soft shadow (`0 3px 8px rgba(0,0,0,0.12)`) gliding via `.snappy` spring.
* **Rule:** 2-5 short single-word labels (never wrap text). Never use as a top-level `Tab Bar`.

### `Search Bar` + Scope Bar
* **Dimensions:** `36 pt` inline (`40-44 pt` floating pill), `10-12 pt` radius (classic) or `9999px` (iOS 26), `tertiarySystemFill` or `Liquid Glass`.
* **Contents:** Leading magnifying glass (`15 pt`, `secondaryLabel`), `17 pt` input, trailing clear `(x)` / dictation mic. On focus, `Cancel` slides in from trailing edge. Optional `Segmented Control` scope bar sits directly underneath (`All | Unread | Flagged`).

### `Text Fields` & `Pickers`
* Use clean borderless rows inside `Inset Grouped` sections (iOS) or `1px` crisp rounded fields (`6-8 pt` radius, `22-28 pt` height) with system focus ring (`Tint` at `30%` opacity) on macOS.
* Use inline compact `DatePicker` pills (`Apr 12, 2026` / `9:41 AM` tinted gray pills) that expand inline or in a popover rather than taking permanent screen height.

### `Progress & Activity Indicators`
* **Determinate:** Linear `4 pt` capsule track filled with `Tint` (e.g., file upload), or circular ring (`Fitness`).
* **Indeterminate:** Apple's 8- or 12-tick radial spinner (`UIActivityIndicatorView` / `ProgressView()`) — never generic bouncing neon dots.

---

## 4. `Bento` Cards & Tiles

* **Radii:** `20-24 pt` on iOS/iPadOS; `28 px` on `Apple.com Web`.
* **Internal Padding:** `16-20 pt` mobile; `28-36 px` desktop/web.
* **Anatomy (Top to Bottom):**
  1. Kicker / SF Symbol (`12-13 pt Semibold`, uppercase or `Tint` color)
  2. Hero Metric or Headline (`24-48 pt Bold`, `tabular-nums`)
  3. Concise supporting line (`15-17 pt`, `secondaryLabel`, max 2-3 lines)
  4. Visual chart / graphic / concentric inner pill (`R_inner = max(0, R_outer - padding)`).

---

## 5. `SF Symbols` Mastery (Icons as Typography)

In Apple's system, icons are **typographic glyphs** calibrated to `SF Pro` — never mismatched third-party illustrations or emojis.

* **9 Optical Weights:** `UltraLight`, `Thin`, `Light`, `Regular`, `Medium`, `Semibold`, `Bold`, `Heavy`, `Black`. **Always match icon weight to adjacent text weight** (`17pt Regular` label -> `Regular` symbol; `17pt Semibold` button -> `Semibold` symbol).
* **3 Scales:** `Small`, `Medium` (default), `Large` (toolbar icon-only buttons).
* **4 Rendering Modes:**
  1. **Monochrome:** Single uniform color (`Tab Bars`, `Nav Bars`, list trailing chevrons).
  2. **Hierarchical:** One base color with automatic opacity layers (`100%`, `40%`, `20%`) for quiet depth.
  3. **Palette:** 2-3 explicit custom colors per symbol layer.
  4. **Multicolor:** Apple's semantic realistic colors (`Weather` sun/rain, `Health` heart, `Settings` badges).
* **Dynamic Animations & Variable Value:** `.symbolEffect(.bounce)`, `.pulse`, `.wiggle`, `.rotate`, `.breathe`, `.variableColor`, plus `variableValue: 0.0...1.0` for signal/battery/volume meters.
* **Web SVG Equivalence:** When building for the browser, use crisp monochrome SVGs with `stroke-linecap="round"`, `stroke-linejoin="round"`, and `stroke-width: 1.75` to `2.2` at `20-24px` (matching `Medium/Semibold` SF Symbols). Never mix sharp-cornered icons with rounded ones or drop emojis into `<button>` / `<nav>` chrome.
