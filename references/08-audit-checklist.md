# 08. 30-Point 1:1 Apple Quality Audit & Anti-Slop Fixes

Score every screen or prototype before shipping. Each check is binary: **Pass (`1`)** or **Fail (`0`)**.

---

## Block 1: Hierarchy & Spatial Placement (5 pts)
- [ ] **1. Content-First:** Interface stays quiet; zero decorative borders, noisy patterns, or competing chrome.
- [ ] **2. Chrome vs. Content Separation:** Navigation bars and toolbars float cleanly above scrollable content inside `Safe Area` bounds.
- [ ] **3. Right Navigation Archetype:** Max 3-5 bottom tabs on iPhone; `Sidebar (200-260pt)` on Mac/iPad; clear `< Back` on drill-down views.
- [ ] **4. `Large Title` -> `Inline` Collapse:** Root screens lead with `34pt Bold` titles that collapse cleanly into `17pt Semibold` center titles on scroll.
- [ ] **5. Ergonomic Hit Targets:** Every interactive control meets `44 x 44 pt` minimum (`60 x 60 pt` on visionOS).

## Block 2: Typography & Numbers (5 pts)
- [ ] **6. Apple Font Stack & Smoothing:** Uses `-apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text"` + `-webkit-font-smoothing: antialiased`.
- [ ] **7. Optical Tracking & Leading:** Display titles (`>= 20pt`) use tight negative tracking (`-0.015em` to `-0.025em`); captions use neutral/positive tracking.
- [ ] **8. Numeric Stability (`tabular-nums`):** All counters, timers, prices, and table columns enable `font-variant-numeric: tabular-nums` / `.monospacedDigit()`.
- [ ] **9. Minimum Size Floor:** Nothing below `11pt` on iOS (`10pt` on macOS, `12px` on Web).
- [ ] **10. Consistent Icon Weight:** `SF Symbols` or round-stroke SVG icons match adjacent font weight (`stroke-linecap="round"`).

## Block 3: Color, Dark Mode & `Liquid Glass` (5 pts)
- [ ] **11. Single Key Accent:** 90%+ of the screen is neutral; one `Tint Color` signals interactivity and selection.
- [ ] **12. No Pure `#000` Web Body Text:** Light web UI uses `#1D1D1F` ink on `#F5F5F7` canvas with `#FFFFFF` cards.
- [ ] **13. True Dark Mode Elevation:** Depth shifts brighter (`#000000` -> `#1C1C1E` -> `#2C2C2E`) with `1px rgba(255,255,255,0.08)` borders and dark-tuned accents (`#0A84FF`).
- [ ] **14. `Liquid Glass` Chrome-Only Discipline:** Blur/glass is applied **only** to floating bars, pills, sidebars, and ornaments — **never** to list rows or content cards, and never glass-on-glass.
- [ ] **15. Safari Glass Prefix & Contrast:** Every `backdrop-filter` is paired with `-webkit-backdrop-filter` and meets $\ge 4.5:1$ contrast (`Smart Diffusion`).

## Block 4: Components & Concentricity (5 pts)
- [ ] **16. Concentric Corner Math:** Nested elements obey $R_{\text{inner}} = \max(0, R_{\text{outer}} - \text{padding})$.
- [ ] **17. Exact List Hairlines:** `0.5pt` separators inset `60pt` from left (aligned with text, not icon) and omitted after the last row.
- [ ] **18. Button Weight Hierarchy:** At most one `Filled` CTA per screen; secondary actions use `Tinted`, `Gray`, `Plain`, or `Glass`.
- [ ] **19. Authentic Micro-Specs:** `Switch` is `51x31pt`, `Sheet Grabber` is `36x5pt`, macOS `Traffic Lights` are `12pt` circles with `8pt` gap top-left.
- [ ] **20. Zero Emoji UI Icons:** All navigation, toolbar, and settings badges use `SF Symbols` or crisp vector SVGs — never raw emojis.

## Block 5: Motion & Accessibility (5 pts)
- [ ] **21. Spring Physics Only:** All interactive UI transitions use `.smooth`, `.snappy`, or `.bouncy` curves — zero `linear` transitions.
- [ ] **22. Complete Interactive States:** Every control defines `hover` (pointer), `active` (`scale ~0.96`), `focus-visible`, and `disabled`.
- [ ] **23. Soft Layered Shadows:** Light mode uses subtle ambient + contact shadows (`alpha <= 0.18`); zero heavy dark blurs.
- [ ] **24. `prefers-reduced-motion`:** Zoom, parallax, and spring motion degrade to subtle `0.2s` opacity fades.
- [ ] **25. `prefers-reduced-transparency`:** All `Liquid Glass` surfaces fall back cleanly to opaque high-contrast backgrounds.

## Block 6: UX Copy & Edge States (5 pts)
- [ ] **26. Calm, Direct Apple Copy:** 1-4 word titles, imperative verb CTAs (`Save`, `Continue`, `Delete`), zero hype or exclamation spam.
- [ ] **27. Specific Destructive Alerts:** Alerts name the exact object and action (`"Delete Note?"` -> `Cancel` / `Delete`), never `"Are you sure? Yes/No"`.
- [ ] **28. Designed Empty States:** Empty views follow `ContentUnavailableView` (`48pt` hierarchical icon + `Title 2` + concise explanation + 1 action).
- [ ] **29. Proper Capitalization:** Title Case for nav titles/buttons/headers; Sentence case for descriptions, footers, and alert bodies.
- [ ] **30. Automated CLI Audit:** `python3 scripts/audit_apple_design.py <target> --strict` exits `0` with zero `FAIL` findings.

---

## Scoring Guide
* **28–30 pts:** 1:1 Native Apple Craftsmanship.
* **22–27 pts:** Strong foundation — polish concentric radii, separator insets, or copy.
* **< 22 pts:** Generic template feel — revisit [03-layout-and-navigation.md](./03-layout-and-navigation.md) and [02-foundations-tokens.md](./02-foundations-tokens.md).

---

## Visual Before & After Reference

![iOS Settings Before and After](../assets/before-after/01-ios-settings-before-after.png)
![Dark Mode and Liquid Glass Before and After](../assets/before-after/04-dark-mode-glass-before-after.png)

---

## Top 12 AI Anti-Slop Quick Fixes

| Generic AI Symptom | 30-Second 1:1 Apple Fix |
| :--- | :--- |
| Screen looks muddy / over-blurred | Remove `backdrop-filter` from all cards and rows; keep glass strictly on floating bars and pills |
| Cards blend into white background | Set page canvas to `#F5F5F7` (Web) or `#F2F2F7` (iOS) and cards to `#FFFFFF` with `alpha <= 0.06` shadow |
| Dark mode looks flat and unreadable | Separate surfaces `#000000` -> `#1C1C1E` -> `#2C2C2E` + `1px rgba(255,255,255,0.08)` border |
| Inner buttons look awkward in card corners | Apply `R_inner = max(0, R_outer - padding)` |
| Headings look generic | Switch to `-apple-system`, `font-weight: 700`, `letter-spacing: -0.025em` |
| Timers/counters jitter horizontally | Add `font-variant-numeric: tabular-nums` |
| List dividers cut across icons | Set `left: 60px` on `0.5px` hairline and hide `:last-child` divider |
| Modal looks like a generic popup | Add top `36x5px` grabber, `38px` top radius, and `scale(0.92)` on root view behind it |
| UI uses emojis inside buttons/tabs | Replace with `SF Symbols` or uniform `stroke-linecap="round"` monochrome SVGs |
| Glass blur vanishes in Safari | Prefix every `backdrop-filter` with `-webkit-backdrop-filter` |
| Transitions feel robotic | Replace `linear` / `ease-in-out` with `--ease-apple-snappy` (`cubic-bezier(0.2, 0.8, 0.2, 1.0)`) |
| Alerts say `"Are you sure? Yes / No"` | Rename to `"Delete [Item]?"` with `Cancel` and destructive red `Delete` |
