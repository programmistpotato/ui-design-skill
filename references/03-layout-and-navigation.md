# 03. Layout, Placement, Safe Areas & Navigation (1:1)

Exact **spatial placement** is what makes an Apple interface immediately intuitive. Users know in milliseconds where they are, where to tap, and how to go back.

---

## 1. Safe Areas & Ergonomic Hit Targets (iPhone Portrait 1:1)

```text
+----------------------------------------------------+
|   09:41         [  Dynamic Island  ]      ••• 5G   |  <- Top Safe Area: ~59pt (Dynamic Island) / 47pt (Notch)
|----------------------------------------------------|
|   (< Back)                      ( ••• ) ( + )      |  <- Navigation Bar (44pt inline row)
|   Screen Title (34pt Bold)                         |  <- Large Title (collapses into centered 17pt on scroll)
|   [ Q  Search                                ]     |  <- Optional inline Search Bar (36pt)
|----------------------------------------------------|
|                                                    |
|   <- 16pt ->   CONTENT CANVAS         <- 16pt ->   |  <- Scrolls UNDERNEATH floating top & bottom chrome
|                (Lists, Bento cards,                |
|                 charts, media)                     |
|                                                    |
|      +-----------------------------------+  +---+  |
|      |  [Home]  [Browse]  [Saved] [Gear] |  | Q |  |  <- Floating Liquid Glass Tab Bar + Search Role
|      +-----------------------------------+  +---+  |
|                   ============                     |  <- Home Indicator Safe Area: 34pt
+----------------------------------------------------+
```

### Key Placement Constants
* **Minimum Hit Target:** **`44 x 44 pt`** on iOS, iPadOS, watchOS, and tvOS (**`60 x 60 pt`** on visionOS). Even if a glyph is `18-22pt`, its tappable frame must expand to at least `44 x 44 pt`.
* **Horizontal Margins:** **`16 pt`** on standard iPhones (`20 pt` on Max/Plus). Never let text touch the hardware bezel; full-bleed photos/maps can bleed to the edge while text respects `Safe Area`.
* **Content Underlap:** Lists and scroll views extend behind translucent top and bottom bars (`padding-bottom` clears the `Tab Bar` + `Home Indicator` so the final row can always scroll fully into view).

---

## 2. Apple's Three Navigation Architectures (Pick One Per Level)

1. **Flat (`Tab Bar`):** Peer top-level destinations (`Music`, `Health`, `App Store`, `Clock`). On iPhone, limit to **3-5 tabs**. If you need 6+, split into a `Sidebar` on iPad/Mac or move secondary views into a profile/settings sheet.
2. **Hierarchical (`Navigation Stack`):** Drill-down trees (`Settings`, `Mail`, `Files`). Always provide a leading `< Back` button (with edge-swipe back gesture).
3. **Content-Driven / Multi-Column (`Split View`):** Productivity canvases (`Notes`, `Finder`, `Messages`, `Maps`). Collapses cleanly to a stack on compact iPhone screens and expands to 2-3 columns on iPad/Mac.

---

## 3. `Navigation Bar` Anatomy (Large Title -> Inline Collapse)

* **At Scroll Top (`Large Title`):**
  * Top action strip (`44 pt` height): leading `< Back` pill (if not root) + trailing grouped `Liquid Glass` action cluster (max 2-3 icons, or 1 concise text button like `Done` / `Edit`).
  * Below it, leading-aligned at `16 pt` margin: **`Large Title` (`34 pt Bold`, `-0.025em`)**.
  * *Rule:* Use `Large Title` on root tabs to anchor context; use `Inline Title` (`17 pt Semibold`, centered) on deep detail screens (e.g., inside an open email or note).
* **On Scroll Down (`Inline Title`):**
  * Once scrolled past ~32pt, `Large Title` slides away and cross-fades cleanly into the centered **`17 pt Semibold`** inline title inside the `44 pt` bar while content glides underneath.

---

## 4. Floating `Liquid Glass Tab Bar` (iOS 26+) vs. Classic Bar

### iOS 26+ Floating Architecture (Default)
* **Capsule Geometry:** Floats with `16-20 pt` horizontal inset above the `Home Indicator`.
* **Active Tab Pill:** Highlighted by a subtle concentric inner pill and your single `Tint Color`.
* **Detached `Search` Role:** When search is a top-level destination, Apple detaches it into a circular floating glass pill to the right of the tab capsule — right under the thumb.
* **Scroll Minimization (`.onScrollDown`):** Optionally shrinks into a compact active-tab pill while scrolling down, expanding back on scroll up.
* **Bottom Accessory Stacking (`Mini-Player`):** Docked audio/status bars (like `Apple Music`) float as a separate thin glass capsule directly *above* the `Tab Bar`.

### Classic `Tab Bar` (Legacy iOS < 26 Compatibility)
* Anchored edge-to-edge at the bottom (`49 pt` content + `34 pt` `Home Indicator`), filled SF Symbol when active, outline when inactive, `10-11 pt Medium` label below.

---

## 5. Multi-Column `Split View` (`iPadOS` & `macOS`)

```text
+---------------+--------------------+-----------------------------------+-------------+
| o o o    [=]  | Notes      [+] [Q] |  [Aa] [v] [Clip]      [Share] [i] |  Inspector  |
+---------------+--------------------+-----------------------------------+-------------+
| Favorites     | SEARCH             |                                   | Typography  |
|  [Folder] All |--------------------|  Document Title                   | [ B ][ I ]  |
|  [Star] Work  | * Q4 Design Spec   |                                   |             |
|               |   Today, 2:20 PM   |  Focused reading width            | Alignment   |
| iCloud        |--------------------|  (65-75 characters per line)       | [=][=][=]   |
|  [Box] Home   |   Grocery List     |  with clean vertical rhythm.      |             |
|  [Bin] Trash  |   Yesterday        |                                   | Spacing     |
+---------------+--------------------+-----------------------------------+-------------+
   200-260 pt         260-340 pt                 Fluid (min 400pt)          260-300 pt
   (Sidebar)        (Content List)               (Detail Canvas)           (Optional)
```

* **Sidebar (`200-260 pt`):** Translucent vibrancy (`Behind Window` on macOS). Always paired with a `[=]` sidebar toggle button near the top-left traffic lights.
* **Content List (`260-340 pt`):** Shows title + 1-2 preview lines + timestamp. Active row uses your `Tint` (when focused) or muted gray (when focus moves to the editor).
* **Detail Canvas:** Clean, uncluttered primary workspace.
* **Inspector (`260-300 pt`):** Optional trailing column (`Pages`, `Keynote`, `Xcode`, `Finder Get Info`) toggled via an `(i)` or sliders button.

---

## 6. Modality Decision Tree & Keyboard Avoidance

Use modality strictly for self-contained tasks (`Create`, `Filter`, `Pay`), never for routine browsing:

| Modal Type | When to Use | Exact 1:1 Behavior & Specs |
| :--- | :--- | :--- |
| **Sheet** | Creating/editing an item, filters, account panel, onboarding | Top-center **`Grabber` (`36 x 5 pt`)**; root screen scales to **`0.92`** behind it (`iPhone`); supports `.medium` (50%) and `.large` (92%) detents; swipe down to dismiss |
| **Full-Screen Cover** | Immersive camera, full-screen video/photo viewer, AR | Covers 100% of screen; always includes an explicit top-left/right close `(x)` or `Done` button |
| **Popover** | Contextual tools/pickers on `iPadOS` & `macOS` | Anchored arrow pointing to trigger, `~320 pt` max width; auto-adapts to a `Sheet` on `iPhone` |
| **Context Menu** | Secondary actions on long-press (iOS) or right-click (Mac) | Target item lifts with blur backdrop; menu uses `SF Symbols` aligned trailing, destructive action in Red at bottom |
| **Alert** | Critical irreversible confirmation or system permission/error | Centered **`270 pt`** frosted dialog; 1-line title, 1-2 line reason, 2 side-by-side buttons (or stacked for 3+). Never use for toast feedback |
| **Keyboard Avoidance** | Forms, chat (`Messages`), `Notes` formatting bar | Pin primary `Continue`/`Send` CTA or formatting bar cleanly to the top of the software keyboard (`safeAreaInset(edge: .bottom)`), never hidden behind it |
