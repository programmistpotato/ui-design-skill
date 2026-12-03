# 06. All 7 Apple Platforms & Ecosystem Ergonomics (1:1 Specs)

Apple's design language stays **unified in spirit (`Liquid Glass`, `SF Pro`, `Concentricity`) yet tailored in ergonomics**. Never simply stretch an iPhone layout onto a Mac, Watch, TV, or Spatial canvas.

---

## Side-by-Side Platform Comparison Matrix

| Platform | Input & Viewing Distance | Base `Body` / Min Size | Min Hit Target | Primary Navigation | Key Spatial Signature |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **iOS** | Single thumb (~30 cm) | `17 pt` / `11 pt` | `44 x 44 pt` | Floating bottom `Tab Bar` (3-5) + `Nav Stack` | Thumb-zone actions, `Dynamic Island`, stacked `Sheets` |
| **iPadOS** | Touch + Trackpad + Pencil (~40 cm) | `17 pt` / `11 pt` | `44 x 44 pt` | Morphing Top `Tab Bar` <-> Left `Sidebar` | `Compact/Regular` size classes, `Popover`, pointer magnetism |
| **macOS** | Mouse + Trackpad + Keyboard (~60 cm) | `13 pt` / `10 pt` | Compact (`24-32 pt`) | `Sidebar (200-260pt)` + `Unified Toolbar` + `Menu Bar` | `12pt` traffic lights top-left, multi-window, trailing `Inspector` |
| **watchOS** | Wrist tap + `Digital Crown` (~25 cm) | `16-17 pt` / `12 pt` | `44 x 44 pt` full-width | Vertical scroll + `Smart Stack` + `Page Dots` | Pure `#000000` bezel blend, `Scene Padding` for curved corners |
| **tvOS** | Siri Remote swipe/click (~3 m) | `29 pt` / `23 pt` | Focus cards (`40-60 pt` gap) | Top floating `Tab Bar` | `1920x1080` canvas, **`90pt` H / `60pt` V** overscan safe zone |
| **visionOS** | Eye gaze + finger pinch (Spatial) | `17 pt` (`Medium`) / `12 pt` | **`60 x 60 pt`** | External `Tab Bar` & bottom `Ornaments` | Frosted glass windows, gaze-hover glow, physical depth |
| **Apple.com Web** | Mouse / Scroll / Touch | `17 px` / `12 px` | `44 x 44 px` touch | `44px` global + `52px` sticky frosted bar | `#F5F5F7` canvas, `-0.028em` display headlines, `Bento Grid` |

---

## 1. iOS (iPhone) — One-Handed Thumb Ergonomics
* **Top for Seeing, Bottom for Acting:** Place `Large Title` and read-only charts near the top; anchor frequent interactive controls (`Safari` address bar, `Tab Bar`, `Messages` composer, `Sheet` primary CTA) in the lower third.
* **Fluid Gestures:** Edge-swipe from leading edge pops navigation stack; swipe down dismisses sheets; pull-to-refresh triggers system activity spinner.
* **Background Rule:** `#F2F2F7` / `#000000` (`Grouped`) for structured lists; `#FFFFFF` / `#000000` for editors and full-bleed feeds.

## 2. iPadOS — Adaptive Windows & Pointer Magnetism
* **Morphing `Tab Bar <-> Sidebar` (iPadOS 18-26+):** A floating top-center capsule displays tabs; tapping the leading sidebar button smoothly morphs it into a full-height left `Sidebar`.
* **`Stage Manager` & `Split View`:** Support seamless resizing down to `Compact` (iPhone width) and expansion to 2-3 columns (`Regular` width).
* **Pointer & Apple Pencil:** Interactive icons subtly lift and snap under the cursor (`Hover Effect`); `Popovers` replace full-screen sheets for contextual tools.

## 3. macOS — Density, Precision & Keyboard-First
```text
+-------------------------------------------------------------------+
| (o)(o)(o)  [Sidebar]  [<][>]   Toolbar Pills    [Search (Cmd+F)] |  <- 52pt Unified Toolbar
+---------------+-----------------------------------+---------------+
| Translucent   |                                   | Inspector     |
| Sidebar       |  Dense 13pt Content Workspace     | (260-300pt)   |
| (200-260pt)   |  Tables, Multi-Column, Shortcuts  | Contextual    |
+---------------+-----------------------------------+---------------+
```
* **Traffic Lights:** Close (`#FF5F57`), Minimize (`#FEBC2E`), Zoom (`#28C840`) — **`12 x 12 pt`** circles with **`8 pt` spacing**, inset `~12-16 pt` from top-left inside a `52 pt` `Unified Toolbar`.
* **Desktop Information Density:** `13 pt` body text, compact `24-32 pt` table rows, sortable headers, trailing `Inspector`, full `Menu Bar`, and keyboard shortcuts (`Cmd+F`, `Cmd+N`, `Cmd+,`, `Cmd+K`).
* **Multi-Window Freedom:** Let documents open in independent windows rather than locking users inside modal overlays.

## 4. watchOS — 2-Second Glanceability
* **Always `#000000` Edge:** Interface melts seamlessly into the physical watch bezel; cards use soft rounded fills (`22-24 pt` radius).
* **1-2 Actions Max:** Full-width pill buttons; `Scene Padding` keeps text safe from curved corners; `Digital Crown` drives detented vertical scrolling and `Smart Stack` widgets.

## 5. tvOS — 10-Foot Living Room Canvas
* **Overscan Safe Zone:** Design on **`1920 x 1080`**, keeping all interactive cards, titles, and buttons inset **`90 pt` horizontally** and **`60 pt` vertically** (poster art can bleed edge-to-edge).
* **Focus Engine:** No cursor exists — the currently focused item scales up (`~1.06-1.10`), casts a soft elevated shadow, and reveals specular tilt parallax as the user scrubs the Siri Remote.

## 6. visionOS — Spatial Windows & Detached Ornaments
```text
   [Lib]          +---------------------------------------+
   [3D ] <-20pt-> |  Frosted Spatial Glass Window         |
   [Env]          |  17pt Medium body · 60pt hit targets  |
   [Set]          |  Gaze hover glow on every control     |
                  +---------------------------------------+
                             ^ 20pt gap
                     [  |<   |>   >|  |  Share  |  Info  ]   <- Bottom Ornament
                             ---- (Window Grab Bar) ----
```
* **Adaptive Glass Windows (`.glassBackgroundEffect()`):** Windows sample real-world room light rather than using flat white/black fills.
* **Detached `Ornaments`:** Float tab bars (`60x60pt` circular buttons) and media toolbars **`~20 pt` outside** the window edge so content stays unobstructed.
* **Gaze + Pinch Ergonomics:** `60 x 60 pt` minimum hit targets with `12-16 pt` gaps and automatic hover highlight on eye gaze before pinch.

## 7. Apple.com Web — Editorial Storytelling & Bento Architecture
1. **Sticky Chrome:** `44 px` translucent global header + `52 px` sticky frosted local product bar with trailing `#0071E3` `Buy` pill.
2. **Light / Pro Dark Cadence:** Alternate `#F5F5F7` canvas sections (`#FFFFFF` cards, `#1D1D1F` ink) with dramatic `#000000` Pro hardware sections (`#161617` cards, `#F5F5F7` ink).
3. **Typography:** Short, punchy display headlines (`56-80 px`, `-0.028em`) paired with `550-680 px` constrained muted prose (`#6E6E73` / `#86868B`).
4. **Asymmetric `Bento Grid`:** `max-width: 1060px`, `20-24px` gutters, `28px` tile radii, `tabular-nums` oversized stats, and `Buy` pill + `Learn more >` text link pairs.
