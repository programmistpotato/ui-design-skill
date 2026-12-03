# 07. Complete Catalog of 26 Apple Designs (1:1 Blueprints)

A comprehensive teardown of **every iconic Apple first-party app and system surface**. Pick the closest blueprint to your product and mirror its exact layout, spacing, color discipline, and micro-interactions.

---

## Group 1: System Lists & File Browsers

### 1. Settings (iOS / macOS)
* **Archetype:** Hierarchical `Inset Grouped Form`.
* **1:1 Layout:**
  ```text
  [ Large Title "Settings" ]
  [ Q  Search                                ]
  +------------------------------------------+
  | (Avatar)  Full Name                   >  |  <- 58-60pt avatar banner
  +------------------------------------------+
  +------------------------------------------+
  | [Icon] Airplane Mode               (  o) |  <- 29x29pt squircle + 51x31pt Switch
  |        --------------------------------- |  <- 60pt inset 0.5pt hairline
  | [Icon] Wi-Fi             Studio_5G    >  |  <- Secondary value + disclosure chevron
  +------------------------------------------+
  ```
* **Specs:** `#F2F2F7` / `#000000` grouped canvas; `#FFFFFF` / `#1C1C1E` cards; `20-22pt` radius; `44pt` min row height.
* **Clone For:** User profiles, app preferences, account portals, configuration panels, onboarding checklists.

### 2. Finder (macOS)
* **Archetype:** Multi-mode desktop `Split View` file manager.
* **1:1 Layout:** Translucent `Sidebar` (`Favorites`, `iCloud`, `Locations`, `Tags`) + `52pt` `Unified Toolbar` (`< >` nav pill, 4-way view switcher `Icons / List / Columns / Gallery`, Share, Search) + bottom `Path Bar` & status strip (`14 items, 120 GB available`).
* **Signature Detail:** **Miller Columns** — clicking a folder opens its children in the adjacent right column; `Spacebar` triggers `Quick Look` preview.
* **Clone For:** Cloud drives, asset managers, DAM systems, developer workspaces.

### 3. Files (iOS / iPadOS)
* **Archetype:** Mobile hybrid of `Tab Bar` (`Recents`, `Shared`, `Browse`) + folder grid/list.
* **Signature Detail:** Root `Browse` uses `Inset Grouped` locations and color-coded tag dots; folder view displays crisp first-page document thumbnails.
* **Clone For:** Document vaults, study portals, mobile asset browsers.

---

## Group 2: Productivity & Documents

### 4. Notes
* **Archetype:** 3-column workspace (`Folders -> Note List -> Clean Editor`).
* **Specs:** Warm `#FF9500` / `#FFB300` accent; clean distraction-free `#FFFFFF` / `#1C1C1E` writing surface; floating formatting bar above keyboard on iOS (`Checklist`, `Aa`, `Table`, `Attach`, `Markup`).
* **Signature Detail:** Pinned notes group at top; centered muted timestamp (`13pt`) at top of every note; instant search across typed text and scans.
* **Clone For:** Knowledge bases, rich text editors, CRMs, study notes.

### 5. Mail
* **Archetype:** `Master-Detail` (`Mailboxes -> Message List -> Reading Pane`).
* **1:1 Cell Anatomy:** Leading `10pt` blue unread dot inside `16pt` gutter, bold sender (`17pt Semibold`) + trailing timestamp & chevron, `15pt Medium` subject, 2-line `secondaryLabel` snippet. Bottom toolbar holds filter toggle, sync status, and trailing compose button.
* **Signature Detail:** Full-width leading/trailing spring swipe actions (Mark Read, Flag, Archive, Trash).
* **Clone For:** Inboxes, support ticket queues, notification centers, email clients.

### 6. Reminders
* **Archetype:** Smart-summary `2x2 Bento` header + sectioned task list.
* **1:1 Layout:** Top `2x2` grid (`Today`, `Scheduled`, `All`, `Flagged`), each tile pairing a colored icon circle (top-left) with a bold `tabular-nums` count (top-right). Below: `My Lists` in `Inset Grouped` style. Inside a list: circular checkboxes, inline pill tags, overdue dates in `#FF3B30`.
* **Clone For:** Task managers, habit trackers, sprint backlogs, to-do apps.

### 7. Calendar
* **Archetype:** Temporal grid (`Day / Week / Month / Year`) anchored by `#FF3B30`.
* **Signature Detail:** Today highlighted in a solid red circle; live current-time red hairline with leading dot; event blocks use translucent category fill with a crisp `3pt` solid leading bar.
* **Clone For:** Schedulers, booking engines, time blockers, shift planners.

### 8. Freeform
* **Archetype:** Infinite dot-grid canvas (`95%` unobstructed workspace).
* **Signature Detail:** Minimal floating glass pills at top corners; contextual floating pill bar appears directly under selected canvas objects.
* **Clone For:** Whiteboards, diagramming tools, visual moodboards.

### 9. Journal
* **Archetype:** Emotional vertical card feed with `#5856D6` indigo accent.
* **Signature Detail:** Rounded photo collage cards (`20pt` radius), top date header + bookmark indicator, and a glowing centered floating `+` button at bottom.
* **Clone For:** Personal logs, reflection feeds, curated memory timelines.

---

## Group 3: Media & Storefronts

### 10. App Store
* **Archetype:** Editorial magazine storefront (`Today`, `Games`, `Apps`, `Arcade`, `Search`).
* **1:1 Layout:** Tall `Today` hero cards (`360-420pt`, `24pt` radius) with bold titles over subtle bottom gradient + embedded app install strip (`60pt` icon + `Get` tinted pill). Detail pages feature a scrollable horizontal metadata bar (`AGE`, `CHART`, `DEVELOPER`) separated by thin vertical hairlines.
* **Signature Detail:** Seamless `Matched Geometry` expansion from `Today` card to full article.
* **Clone For:** Marketplaces, plugin stores, course catalogs, editorial hubs.

### 11. Apple Music
* **Archetype:** Content showcase + persistent floating **`Mini-Player`** above `Tab Bar`.
* **Specs:** `#FA243C` / `#FF2D55` accent; square album art (`8-12pt` radius); bold section headers; minimal text clutter.
* **Signature Detail:** Tapping the `Mini-Player` expands into `Now Playing` with live artwork-sampled ambient blur, time-synced lyrics, and `Black Glass` controls.
* **Clone For:** Audio/podcast apps, media players, streaming dashboards.

### 12. Photos
* **Archetype:** Maximum `Deference` — chrome disappears around imagery.
* **1:1 Layout:** Tight edge-to-edge square/aspect photo grid (`2pt` or `0pt` gap) beneath floating glass view-switcher pills (`Years / Months / Days / All`). Single tap hides all controls on pure black/white.
* **Clone For:** Galleries, portfolios, AI image studios, asset libraries.

### 13. Podcasts
* **Archetype:** Companion to `Apple Music` with `#AF52DE` purple tint.
* **Signature Detail:** `Up Next` horizontal cards showing remaining duration (`18m left`) and a slim progress bar directly beneath episode metadata.

### 14. Apple TV
* **Archetype:** Dark `#000000` cinema canvas with full-bleed `16:9` hero posters, gradient title overlay, `Up Next` row, and high-contrast `Play` pill.

### 15. Apple Books & Apple News
* **Apple Books:** Uses `New York` serif headings, `2:3` book cover proportions with subtle spine crease highlight, and clean reading progress percentages.
* **Apple News:** High-contrast editorial grid with bold condensed display headers, topic pill badges, and `#FA243C` accent.

---

## Group 4: Live Canvas & Utilities

### 16. Weather
* **Archetype:** Modular translucent bento tiles over an animated live-sky canvas.
* **1:1 Layout:**
  ```text
  [         Cupertino         ]   <- Sticky centered header (collapses to "Cupertino | 72° Clear")
  [            72°            ]   <- Thin/Light 96pt SF Pro Display temperature
  [       Mostly Clear        ]
  +---------------------------+
  | HOURLY FORECAST           |   <- Translucent sky-tinted module
  | Now  2PM  3PM  4PM  5PM   |
  +---------------------------+
  +------------+ +------------+
  | UV INDEX   | | WIND       |   <- 2-column square Bento metrics
  | 4 Moderate | | 6 mph NW   |
  +------------+ +------------+
  ```
* **Signature Detail:** Multi-stop temperature gradient bars inside the 10-day forecast row with a glowing white dot marking current temperature.
* **Clone For:** Telemetry dashboards, climate/IoT widgets, atmospheric status screens.

### 17. Maps
* **Archetype:** Full-bleed interactive canvas + floating trailing glass pill stack + 3-detent bottom `Sheet`.
* **Signature Detail:** Floating glass pills top-right (`Map Mode`, `Location`); draggable bottom `Sheet` collapses down to a compact search bar so the map stays visible.
* **Clone For:** Delivery tracking, travel apps, real-estate maps, mobility platforms.

### 18. Safari
* **Archetype:** Zero-clutter web frame where content owns 92%+ of pixels.
* **Signature Detail:** On iPhone, smart address bar rests at bottom thumb reach and swipes horizontally to switch tabs; shrinks to a tiny domain capsule while scrolling down.

### 19. Clock & Calculator
* **Archetype:** High-contrast `#000000` utility canvas with **`#FF9F0A`** orange accent.
* **Signature Detail:** Circular calculator keys (`50%` radius, `12-14pt` gap) in 3 tonal tiers (`#A5A5A5` functions, `#333333` digits, `#FF9F0A` operators); stopwatch uses `tabular-nums` and opposing translucent green `Start` / gray `Lap` circles.

### 20. Voice Memos
* **Archetype:** Monochrome list + single `#FF3B30` red record dot and scrolling red waveform bars; tapping any row expands an inline scrubber and `±15s` skip controls.

---

## Group 5: Health, Fitness & Finance

### 21. Health
* **Archetype:** Clinical-clarity dashboard (`Summary`, `Sharing`, `Browse`).
* **Specs:** `#F2F2F7` / `#000000` grouped backdrop; `#FFFFFF` / `#1C1C1E` `16-20pt` cards; category icon header (`Heart`, `Sleep`, `Activity`); bold numeric stat paired with muted unit (`72 bpm`).
* **Signature Detail:** Horizontal finger scrubbing across charts triggers `.selection` haptics at each data point.
* **Clone For:** Fintech analytics, medical/wellness trackers, KPI summaries.

### 22. Fitness (`Activity Rings`)
* **Archetype:** Pure `#000000` canvas anchored by neon concentric progress rings: Move `#FA114F`, Exercise `#92E82A`, Stand `#00F5EA`, with rounded caps (`stroke-linecap="round"`) and subtle overlap shadow beyond 100%.

### 23. Wallet & Apple Pay
* **Archetype:** Spatial `Stacked Cards` deck showing `~48pt` card headers; tapping a card lifts it forward, pushes others down, reveals recent transactions below, and invokes Face ID / Apple Pay sheet.
* **Clone For:** Banking cards, transit passes, event tickets, loyalty wallets.

---

## Group 6: Communications

### 24. Messages & Phone / FaceTime
* **Messages:** Top grid of `3-9` pinned circular avatars; conversation list with `10pt` blue unread dots; grouped bubbles where **only the final message in a run gets a tail** (`#007AFF` outgoing iMessage / `#34C759` SMS, `#E9E9EB` light / `#262629` dark incoming); capsule composer with leading `+` drawer trigger.
* **FaceTime / Phone:** Translucent circular action buttons (`Mute`, `Audio`, red `End Call #FF3B30`) floating over blurred contact/video canvas.

---

## Group 7: Pro Productivity & Creative Suites

### 25. `iWork` (`Keynote / Pages / Numbers`) & `Pro Apps` (`Final Cut Pro / Logic Pro / Xcode`)
* **`iWork` Inspector Pattern:** Centered clean document + single trailing contextual **`Inspector` (`260-300pt`)** that dynamically switches tabs based on selected object (Text, Image, Chart).
* **`Pro Apps` Neutral Dark Chrome:** Ultra-dense neutral gray (`#1E1E1E` / `#262626`, `1px #3A3A3A` dividers) so zero UI hue bleeds into color grading, waveforms, or code syntax.

---

## Group 8: System Surfaces

### 26. `Dynamic Island`, `Control Center`, `Widgets / StandBy` & `Spotlight`
* **Dynamic Island & Live Activities:** Compact black pill wrapping sensor cutout with leading icon + trailing `tabular-nums` timer/score; long-press springs into expanded card; Lock Screen Live Activity mirrors glanceable hierarchy.
* **Control Center:** Modular grid of squircles (`1x1`, `2x1`, `2x2`) over heavily blurred wallpaper; off = dark smoked glass, on = crisp lit fill.
* **Widgets & StandBy:** Rigid families (`Small`, `Medium`, `Large`, `ExtraLarge`), 1-2 interactive controls max; `StandBy` uses high-contrast dark mode oversized numerals for bedside viewing.
* **Spotlight:** Centered floating glass search capsule expanding instantaneously into top hit, inline preview, and quick actions.
