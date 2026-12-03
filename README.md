# Apple Design Skill (`apple-design`)

A complete, structured, production-ready **AI Agent Skill** for designing, engineering, and auditing user interfaces **1:1 with native Apple apps and Apple.com** — covering classic Human Interface Guidelines (`Clarity`, `Deference`, `Depth`), **`Liquid Glass` (WWDC 2025-2026)**, all **7 Apple platforms**, **26 first-party app blueprints**, UX writing, drop-in tokens (CSS, Tailwind v4, JSON, SwiftUI), **4 live offline HTML blueprints**, and a zero-dependency CLI auditor.

---

## What's Inside

* **Core Principles & Evolution (`1984-2026`):** Classic HIG + Dieter Rams alignment + unified `Liquid Glass` (`Smart Diffusion`, `Continuous Transparency`, `Black Glass`, `Icon Composer`).
* **Exact Design Tokens (`1:1`):** All 12 System Colors & 6 Grays (Light/Dark + Elevated Dark), `SF Pro` / `SF Pro Rounded` / `SF Mono` / `New York` scales across every OS, concentric radius formula $R_{\text{inner}} = \max(0,\ R_{\text{outer}} - \text{padding})$, and `Apple.com` Web tokens.
* **All 7 Apple Platforms:** `iOS`, `iPadOS`, `macOS`, `watchOS`, `tvOS`, `visionOS`, and `Apple.com Web`.
* **26 Apple First-Party App & Surface Teardowns:** `Settings`, `Finder`, `Files`, `Notes`, `Mail`, `Reminders`, `Calendar`, `Freeform`, `Journal`, `App Store`, `Music`, `Photos`, `Podcasts`, `Apple TV`, `Books & News`, `Weather`, `Maps`, `Safari`, `Clock & Calculator`, `Voice Memos`, `Health`, `Fitness`, `Wallet`, `Messages`, `Phone & FaceTime`, `iWork / Pro Apps`, `Dynamic Island`, `Control Center`, `Widgets / StandBy`, and `Spotlight`.
* **UX Writing & Implementation Recipes:** Apple Voice & Tone, `ContentUnavailableView` empty states, destructive alert anatomy, Welcome Onboarding sheets, and copy-paste HTML/CSS/Tailwind v4/SwiftUI patterns.
* **4 Live Interactive 1:1 HTML Blueprints:** Self-contained offline demos for **iOS**, **macOS**, **Apple.com Bento**, and **visionOS**.
* **Automated CLI Auditor (`scripts/audit_apple_design.py`):** Checks `.html`, `.css`, `.jsx`, `.tsx`, and `.swift` files with `--strict` and `--json` flags.

---

## Before & After Visual Examples

See the exact visual difference between generic AI/template UI and **1:1 Apple HIG craftsmanship** enforced by this skill:

### 1. iOS Settings & Navigation (`Inset Grouped` + `Liquid Glass Tab Bar`)
![iOS Settings Before and After](./assets/before-after/01-ios-settings-before-after.png)
Replaces gradient headers, raw emoji icons, clunky borders, and 6 cramped tabs with 1:1 `Large Title`, `29x29pt` squircle SVG badges, `60pt` hairline insets, `51x31pt` switches, and a floating `Liquid Glass` tab bar ([live demo](./examples/ios-app-blueprint.html)).

### 2. macOS Desktop Workspace (`Split View` + `Unified Toolbar` + `Inspector`)
![macOS Workspace Before and After](./assets/before-after/02-macos-workspace-before-after.png)
Replaces bloated web-admin chrome with `12pt` traffic lights, a `220pt` translucent sidebar, a `52pt` unified toolbar (`Cmd+F`), `13pt` desktop typography, and a trailing contextual inspector ([live demo](./examples/macos-app-blueprint.html)).

### 3. Apple.com Web & Bento Grid (`#F5F5F7` Canvas + `-0.028em` Tracking)
![Apple.com Web Bento Before and After](./assets/before-after/03-web-bento-before-after.png)
Replaces generic SaaS gradient banners and uniform `8px` cards with `#F5F5F7` / `#1D1D1F` contrast, sticky `52px` frosted navigation, sculptural display typography, and concentric `28px` Bento tiles ([live demo](./examples/apple-web-bento.html)).

### 4. Dark Mode Elevation & `Liquid Glass` Discipline
![Dark Mode and Liquid Glass Before and After](./assets/before-after/04-dark-mode-glass-before-after.png)
Replaces muddy glass-on-glass blur and low-contrast dark cards with OLED `#000000 -> #1C1C1E -> #2C2C2E` luminance elevation, dark-tuned `#0A84FF` / `#30D158` accents, and chrome-only `Liquid Glass` ([live demo](./examples/ios-app-blueprint.html)).

---

## 10-Second Installation

`SKILL.md` sits directly at the repository root so cloning installs the skill cleanly with zero extra nesting:

### Antigravity
```bash
# Project-local skill:
git clone https://github.com/educationhome/Apple-Design-Skill.git .agents/skills/apple-design

# Global skill (available across all projects):
git clone https://github.com/educationhome/Apple-Design-Skill.git ~/.gemini/config/skills/apple-design
```

### Claude Code / Cursor / Codex
```bash
# Claude Code:
git clone https://github.com/educationhome/Apple-Design-Skill.git .claude/skills/apple-design

# Cursor:
git clone https://github.com/educationhome/Apple-Design-Skill.git .cursor/skills/apple-design
```

---

## Repository Structure

```text
Apple-Design-Skill/
├── SKILL.md                                  # Core agent entry point (Design Contract, Workflow, 12 Sacred Numbers)
├── README.md                                 # Overview, visual gallery & installation
├── assets/
│   └── before-after/                         # Retina Before vs. After visual comparison PNGs
│       ├── 01-ios-settings-before-after.png
│       ├── 02-macos-workspace-before-after.png
│       ├── 03-web-bento-before-after.png
│       └── 04-dark-mode-glass-before-after.png
├── references/
│   ├── 01-principles-and-evolution.md        # Apple HIG (1984-2026), Dieter Rams, & Liquid Glass laws
│   ├── 02-foundations-tokens.md              # Colors (Light/Dark), SF Pro scales, concentricity & materials
│   ├── 03-layout-and-navigation.md           # Safe Area, Large Title collapse, Tab Bar, Split View, Modality
│   ├── 04-components-1to1.md                 # Inset Grouped lists, 5 button styles, controls, SF Symbols
│   ├── 05-motion-haptics-sound.md            # Spring physics (.smooth/.snappy/.bouncy), haptics & accessibility
│   ├── 06-platforms-ecosystem.md             # iOS, iPadOS, macOS, watchOS, tvOS, visionOS & Web specs
│   ├── 07-apple-apps-catalog.md              # 1:1 anatomy of 26 Apple first-party apps & system surfaces
│   ├── 08-audit-checklist.md                 # 30-point pass/fail gate & top-12 AI anti-slop fixes
│   ├── 09-ux-writing-empty-states.md         # Apple microcopy, alerts, ContentUnavailableView & onboarding
│   └── 10-implementation-recipes.md          # Copy-paste HTML/CSS/Tailwind v4 & SwiftUI recipes
├── resources/
│   ├── apple-tokens.css                      # Drop-in CSS variables, Light/Dark/High-Contrast & Liquid Glass
│   ├── apple-tailwind.css                    # Tailwind CSS v4 @theme & @utility Liquid Glass classes
│   ├── apple-tokens.json                     # Multi-platform JSON design tokens
│   └── swiftui-starter.swift                 # Modern SwiftUI starter (TabView, SplitView, WelcomeSheet)
├── examples/
│   ├── ios-app-blueprint.html                # Live iOS 1:1 prototype (Settings + Rings Bento + Music + Welcome Sheet)
│   ├── macos-app-blueprint.html              # Live macOS 3-column window (Traffic Lights, Sidebar, Inspector)
│   ├── apple-web-bento.html                  # Live Apple.com landing page with Bento Grid & sticky glass bar
│   └── visionos-window-blueprint.html        # Live visionOS spatial glass window with detached Ornaments
└── scripts/
    └── audit_apple_design.py                 # Zero-dependency Python auditor (--strict, --json)
```

---

## Quick Usage

### Open the Live 1:1 Blueprints (Offline)
```bash
open examples/ios-app-blueprint.html
open examples/macos-app-blueprint.html
open examples/apple-web-bento.html
open examples/visionos-window-blueprint.html
```

### Run the Automated Design Auditor
```bash
# Human-readable audit report
python3 scripts/audit_apple_design.py examples/ resources/apple-tokens.css resources/apple-tailwind.css resources/swiftui-starter.swift --strict

# Machine-readable JSON output for CI
python3 scripts/audit_apple_design.py examples/ios-app-blueprint.html --json
```

### Example AI Prompts
* *"Use the `apple-design` skill to build a Settings & Account screen 1:1 with iOS, including Inset Grouped lists, 29x29 icon badges, 60pt separator insets, and Dark Mode."*
* *"Design a desktop knowledge base modeled after macOS Notes and Finder with a 220pt translucent sidebar, 52pt unified toolbar, 13pt typography, and a collapsible trailing inspector."*
* *"Create a product launch page 1:1 with Apple.com using `#F5F5F7`, `#1D1D1F`, tight `-0.028em` display headers, a sticky frosted bar, and a 28px-radius Bento grid."*
* *"Audit my `src/` folder with `scripts/audit_apple_design.py` and `references/08-audit-checklist.md`, and fix every non-Apple pattern."*
