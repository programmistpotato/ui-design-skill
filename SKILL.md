---
name: apple-design
description: >-
  Creates, redesigns, and audits UI/UX 1:1 like native Apple apps and Apple.com
  across iOS, iPadOS, macOS, watchOS, tvOS, visionOS, and Web. Enforces Apple
  Human Interface Guidelines (HIG 2025-2026), Liquid Glass, Smart Diffusion,
  Concentricity, SF Pro typography, semantic colors, Bento grids, Inset Grouped
  Lists, macOS Split View, UX writing, spring physics, and accessibility. Use
  when asked to build or audit an interface "like Apple", apply Apple HIG or
  Liquid Glass, or replicate native iOS/macOS/visionOS/Apple.com design 1:1.
---

# Apple Design Skill (`apple-design`)

Design and engineer interfaces **1:1 with native Apple apps and Apple.com** — from exact zone placement and concentric corner math to semantic color tokens, `SF Pro` typography, `Liquid Glass` (HIG 2025-2026), calm UX copy, and interruptible spring physics.

## The Apple Mental Model (In One Paragraph)

In Apple design, **content comes first (`Content-First`)**, while navigation and controls (`Bars`, `Toolbars`, `Tab Bars`, `Ornaments`) form a distinct floating functional layer rendered in translucent `Liquid Glass` with `Smart Diffusion` for contrast. Every dimension aligns to a `4pt / 8pt` rhythm, nested shapes share a single center of curvature (`Concentricity`: $R_{\text{inner}} = \max(0,\ R_{\text{outer}} - \text{padding})$), color is rationed (a neutral canvas + one key `Tint Color`), copy is concise and respectful, and motion runs on interruptible springs (`Spring Physics`) paired with accessibility fallbacks.

---

## Mandatory Pre-Build Design Contract (Lock Before Coding)

Before writing a single line of UI code or layout, explicitly lock these 4 decisions:

1. **Target Platform:** `iOS` | `iPadOS` | `macOS` | `watchOS` | `tvOS` | `visionOS` | `Apple.com Web` (see [06-platforms-ecosystem.md](./references/06-platforms-ecosystem.md)).
2. **Exact Apple App Archetype:** Pick the closest 1:1 native blueprint from the table below (see [07-apple-apps-catalog.md](./references/07-apple-apps-catalog.md)).
3. **Single Key Accent (`Tint`) + Surface Mode:** Choose **one** key accent color (default `#007AFF` light / `#0A84FF` dark) and ensure full Light + Dark semantic parity.
4. **Chrome-vs-Content Layer Split:** Decide which elements are **floating chrome** (eligible for `Liquid Glass`) and which are **content containers** (opaque or solid tinted surfaces — never glass).

---

## Fast Archetype Selector (1:1 Blueprint Lookup)

| Product or Screen Goal | 1:1 Apple Archetype | Signature Layout & Placement |
| :--- | :--- | :--- |
| Profile, settings, forms, preferences | **Settings** | `Large Title` + `Inset Grouped List` + `29x29pt` squircle icon badges |
| Notes, knowledge base, docs, CRM, files | **Notes / Mail / Finder** | 2- or 3-column `Split View`: `Sidebar (200-260pt)` -> List -> Canvas + `Inspector` |
| Storefront, music, media, editorial feed | **App Store / Music / Photos** | `Today` editorial cards, carousels, `Mini-Player` docked above floating `Tab Bar` |
| Dashboard, analytics, telemetry, tracker | **Health / Fitness / Weather** | Modular `Bento` cards, `tabular-nums` metrics, Activity Rings, ambient sky/canvas |
| Maps, delivery, mobility, local search | **Maps** | Full-bleed interactive map + floating control pills + multi-detent bottom `Sheet` |
| Chat, support, AI assistant, inbox | **Messages** | Top pinned avatars, grouped tail-last bubbles (`#007AFF` / `#E9E9EB`), capsule composer |
| Cards, passes, tickets, billing, fintech | **Wallet** | Spatial `Stacked Cards` deck + `Sheet` transaction ledger + biometric trigger |
| Product landing page, launch showcase | **Apple.com Web** | `44px` global nav + `52px` sticky glass bar, `-0.025em` hero, `Bento Grid` (`#F5F5F7`) |
| Spatial canvas, 3D workspace, media hub | **visionOS Spatial** | Frosted glass window + detached left/bottom `Ornaments` + `60x60pt` gaze targets |

---

## 6-Step Execution Workflow

Follow these steps in order — do not guess spacing, typography, or placement:

1. **Select Platform & App Blueprint.**
   Consult [06-platforms-ecosystem.md](./references/06-platforms-ecosystem.md) and pull the exact ASCII anatomy from [07-apple-apps-catalog.md](./references/07-apple-apps-catalog.md).
2. **Build the Structural Skeleton & Placement.**
   Enforce `Safe Area` insets, `Large Title -> Inline Title` collapse, floating `Liquid Glass Tab Bar` / `Sidebar`, and `Sheet / Popover / Alert` modality rules from [03-layout-and-navigation.md](./references/03-layout-and-navigation.md).
3. **Wire Exact Design Tokens & Recipes.**
   Import [apple-tokens.css](./resources/apple-tokens.css), [apple-tailwind.css](./resources/apple-tailwind.css), [apple-tokens.json](./resources/apple-tokens.json), or [swiftui-starter.swift](./resources/swiftui-starter.swift), using exact values from [02-foundations-tokens.md](./references/02-foundations-tokens.md) and patterns from [10-implementation-recipes.md](./references/10-implementation-recipes.md).
4. **Assemble 1:1 Components & Apple UX Copy.**
   Match `60pt` list separator insets, `51x31pt` switches, button hierarchy, `SF Symbols` weights, empty states (`ContentUnavailableView`), and concise copy from [04-components-1to1.md](./references/04-components-1to1.md) and [09-ux-writing-empty-states.md](./references/09-ux-writing-empty-states.md).
5. **Apply Spring Physics, Haptics & Accessibility.**
   Use `.smooth`, `.snappy`, `.bouncy` springs, `tabular-nums`, `prefers-reduced-motion`, and `prefers-reduced-transparency` per [05-motion-haptics-sound.md](./references/05-motion-haptics-sound.md).
6. **Run the 30-Point Quality Gate & Automated Audit.**
   Verify every item in [08-audit-checklist.md](./references/08-audit-checklist.md) and run the zero-dependency CLI auditor on Web/CSS/Swift files:
   ```bash
   python3 scripts/audit_apple_design.py <path-to-file-or-dir> --strict
   ```

---

## The 12 Sacred Numbers Cheat Sheet

| Metric | Exact Value | Where Applied |
| :--- | :--- | :--- |
| Minimum Touch / Gaze Target | **`44 x 44 pt`** (`60 x 60 pt` visionOS) | Every button, icon, row, and link across iOS / iPadOS / watchOS |
| iPhone Screen Margin | **`16 pt`** (`20 pt` on wider iPhones) | Horizontal inset for `Inset Grouped` cards and content |
| Default Body Size | **`17 pt`** iOS/visionOS · **`13 pt`** macOS | Primary readable copy (`10pt` min macOS, `11pt` min iOS) |
| Large Title -> Inline Collapse | **`34 pt Bold`** -> **`17 pt Semibold`** | Collapses smoothly into centered `Navigation Bar` on scroll |
| Concentricity Formula | **`R_inner = max(0, R_outer - padding)`** | Nested buttons, badges, inner boxes inside rounded cards |
| Squircle Curvature | **Continuous curve (`60%` in Figma)** | All icons, cards, sheets, and controls (no sharp arc seams) |
| Settings Icon Badge | **`29 x 29 pt`**, `6.5-7 pt` continuous radius | Leading icon container in `Inset Grouped` rows |
| List Separator Inset | **`0.5 pt` hairline**, **`60 pt` left offset** | Starts aligned with text label, never under icon, omitted on last row |
| iOS Toggle Switch | **`51 x 31 pt`**, `27 x 27 pt` white thumb | Active: `#34C759` (Light) / `#30D158` (Dark) |
| Modal Sheet Grabber | **`36 x 5 pt`**, `5-8 pt` top offset | Top-center pill on draggable sheets (`scale(0.92)` behind) |
| macOS Sidebar Width | **`200-260 pt`** default (`52 pt` toolbar) | Left column under `12 pt` traffic lights (`8 pt` gap) |
| tvOS Overscan Safe Zone | **`90 pt` horizontal** · **`60 pt` vertical** | All focusable elements inside `1920 x 1080` canvas |

---

## Top 10 Anti-Slop Rules ("Kill Generic AI UI Instincts")

1. **Never put `Liquid Glass` on content.** Glass is strictly for floating chrome (`Tab Bar`, `Nav Bar` pills, `Toolbar`, `Sidebar`, `Ornaments`). Content cards, list rows, and articles must stay opaque or solid tinted.
2. **Never stack glass on glass.** Controls inside a glass container use solid tints, subtle fills, or high-contrast ink — never a second blur layer.
3. **Never ship purple/neon SaaS gradients on generic backgrounds.** Apple uses neutral `#FFFFFF` / `#F2F2F7` / `#F5F5F7` (Light) and `#000000` -> `#1C1C1E` -> `#2C2C2E` luminance elevation (Dark) with one focused `Tint`.
4. **Never use raw emojis as UI navigation or settings icons.** Use `SF Symbols` (native) or uniform round-stroke monochrome SVGs (`stroke-linecap="round"`, matching text weight).
5. **Never use pure `#000000` body text on `#FFFFFF` / `#F5F5F7` web pages.** Use `#1D1D1F` primary ink and `#6E6E73` secondary ink.
6. **Never use uniform corner radii on nested containers.** Always calculate `R_inner = max(0, R_outer - padding)` so inner pills sit concentrically.
7. **Never use `linear` or sluggish `ease` transitions for interactive controls.** Always use spring curves (`.snappy`, `.smooth`, `.bouncy`) and always include `prefers-reduced-motion` and `prefers-reduced-transparency` fallbacks.
8. **Never cram 6+ tabs into an iPhone `Tab Bar`.** Cap at 3-5 tabs plus an optional detached trailing `Search` role pill.
9. **Never write vague `"Are you sure? Yes / No"` alerts.** Name the exact entity and action (`"Delete Note?"` with `Cancel` and destructive red `Delete`).
10. **Never drop `-webkit-backdrop-filter` or ignore `Safe Area`.** Always pair Safari prefixes and preserve `44 x 44 pt` hit targets.

---

## Knowledge Base Index

Load reference files on demand to preserve context window:

| File | When to Read |
| :--- | :--- |
| [01-principles-and-evolution.md](./references/01-principles-and-evolution.md) | Understand Apple design philosophy (1984-2026), Dieter Rams alignment, `Liquid Glass` (WWDC 2025/2026), and fake-vs-native diagnostics |
| [02-foundations-tokens.md](./references/02-foundations-tokens.md) | Look up exact Light/Dark Hex & RGB colors, `SF Pro` scales across all OSes, `Concentricity` math, and materials |
| [03-layout-and-navigation.md](./references/03-layout-and-navigation.md) | Architect `Safe Area`, collapsing `Navigation Bar`, floating `Tab Bar`, `Split View`, `Inspector`, `Sheet`, `Popover`, and `Alert` |
| [04-components-1to1.md](./references/04-components-1to1.md) | Build 1:1 `Settings` rows, 5 button styles, switches, segmented controls, search bars, `Bento` cards, and `SF Symbols` |
| [05-motion-haptics-sound.md](./references/05-motion-haptics-sound.md) | Configure `.smooth` / `.snappy` / `.bouncy` springs, CSS/Framer equivalents, `Taptic Engine` haptics, and accessibility |
| [06-platforms-ecosystem.md](./references/06-platforms-ecosystem.md) | Tailor layouts for `iOS`, `iPadOS`, `macOS`, `watchOS`, `tvOS`, `visionOS`, or `Apple.com Web` |
| [07-apple-apps-catalog.md](./references/07-apple-apps-catalog.md) | Clone the 1:1 structure of 26 Apple first-party apps and system surfaces |
| [08-audit-checklist.md](./references/08-audit-checklist.md) | Run the 30-point pass/fail gate and apply top-12 quick fixes |
| [09-ux-writing-empty-states.md](./references/09-ux-writing-empty-states.md) | Write Apple-grade microcopy, destructive alerts, empty states (`ContentUnavailableView`), and Welcome Onboarding sheets |
| [10-implementation-recipes.md](./references/10-implementation-recipes.md) | Copy production-ready HTML/CSS/JS, Tailwind v4, and SwiftUI snippets for collapsing headers, sheets, and glass chrome |
| [apple-tokens.css](./resources/apple-tokens.css) / [apple-tailwind.css](./resources/apple-tailwind.css) | Drop-in semantic CSS variables and Tailwind CSS v4 `@theme` + `Liquid Glass` utilities |
| [apple-tokens.json](./resources/apple-tokens.json) / [swiftui-starter.swift](./resources/swiftui-starter.swift) | Multi-platform design tokens JSON and native SwiftUI starter (`TabView`, `SplitView`, `WelcomeSheet`) |
| [ios-app-blueprint.html](./examples/ios-app-blueprint.html) / [macos-app-blueprint.html](./examples/macos-app-blueprint.html) | Live offline 1:1 interactive iOS and macOS blueprints |
| [apple-web-bento.html](./examples/apple-web-bento.html) / [visionos-window-blueprint.html](./examples/visionos-window-blueprint.html) | Live offline 1:1 `Apple.com` Bento page and `visionOS` spatial glass window |
| [assets/before-after/](./assets/before-after/) | Visual Before & After comparison PNGs for iOS, macOS, Apple.com Web, and Dark Mode / Liquid Glass |
| [audit_apple_design.py](./scripts/audit_apple_design.py) | CLI auditor checking HTML/CSS/JSX/TSX/Swift for Apple compliance (`--strict`, `--json`) |
