# 05. Motion Physics, Haptics, Sound & Accessibility

Apple interfaces feel alive and tactile not because of flashy long animations, but because every movement obeys **interruptible spring physics** paired with subtle haptic confirmation and rock-solid accessibility fallbacks.

---

## 1. Why Apple Uses Spring Physics (Never `linear`)

* **Velocity Preservation & Interruptibility:** Real-world objects carry momentum. If a user begins swiping a `Sheet` down and suddenly flicks it back up mid-flight, a timed CSS `ease` curve resets velocity and stutters. A spring smoothly redirects existing momentum toward the new target.
* **Functional Meaning Only:** Motion answers three spatial questions: *where did this come from, where did it go, and what is active right now?* Never add decorative loops that slow down repeat workflows.

---

## 2. Exact Spring Presets Across SwiftUI, Framer Motion & CSS

| SwiftUI Preset | `duration` / `bounce` | Motion Character | Framer Motion Equivalent | Web CSS Approximation | 1:1 Use Cases |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **`.smooth`** | `0.35–0.50s`, `bounce: 0.0` | Zero overshoot; glides cleanly to rest | `type: "spring", stiffness: 300, damping: 32` | `cubic-bezier(0.25, 0.1, 0.25, 1.0)` | Modal `Sheet` presentation, `Split View` resize, card expansion |
| **`.snappy`** | `0.24–0.32s`, `bounce: 0.15` | Instant response with tight micro-settle | `type: "spring", stiffness: 420, damping: 30` | `cubic-bezier(0.2, 0.8, 0.2, 1.0)` | `Switch` toggle, `Segmented Control`, button press, tab switch |
| **`.bouncy`** | `0.45–0.55s`, `bounce: 0.30` | Energetic, visible playful oscillation | `type: "spring", stiffness: 380, damping: 20` | `cubic-bezier(0.34, 1.56, 0.64, 1.0)` | `Dynamic Island` morph, confirmation badges, symbol bounce |

### Legacy Pre-iOS 17 Spring Tuning (`response` / `dampingFraction`)
* Snappy snap: `.spring(response: 0.30, dampingFraction: 0.80)`
* Smooth layout shift: `.spring(response: 0.45, dampingFraction: 0.92)`
* Playful bounce: `.spring(response: 0.45, dampingFraction: 0.62)`

---

## 3. Signature Apple Transition Choreographies

1. **Navigation Stack Push (iOS):**
   * Incoming view slides from `100% -> 0%` on X while the previous view shifts `-30%` left behind a subtle dimming scrim (`rgba(0,0,0,0.12)`), preserving spatial memory for edge-swipe back.
2. **Stacked Modal `Sheet`:**
   * Sheet rises with `.smooth` (`0.42s`) while the underlying root screen scales down to **`scale(0.92)`** and rounds its top corners.
3. **Matched Geometry Hero Zoom (`App Store` & `Photos`):**
   * Cards and thumbnails expand directly from their grid frame into full-screen detail views with continuous corner-radius and title interpolation.
4. **`Liquid Glass` Morph (`glassEffectID`):**
   * In iOS 26+, expanding a floating pill into a search field or menu smoothly morphs the glass capsule boundary like liquid surface tension.
5. **Scroll-Linked Scrubbing (`Nav Bar` & `Apple.com`):**
   * `Large Title` collapse and `Apple.com` hardware frame scrubs are bound directly to scroll progress rather than arbitrary timers.

---

## 4. Haptics (`Taptic Engine` / SwiftUI `.sensoryFeedback`)

Synchronize subtle tactile payloads with key state thresholds:

| Haptic Type | Physical Feel | When to Trigger |
| :--- | :--- | :--- |
| `.selection` | Crisp micro-tick | Wheel `Picker` scroll, `Segmented Control` change, chart scrubbing in `Health` |
| `.impact(.light)` | Feather-light tap | Toolbar pill tap, card snap |
| `.impact(.medium)` | Confident click | `Switch` toggle, context menu pop-in |
| `.impact(.soft)` / `.rigid` | Cushioned / firm stop | `Sheet` detent lock, drag-and-drop snap |
| `.success` | Double ascending pulse | `Apple Pay` authorization, task completion |
| `.warning` / `.error` | Sharp double/triple alert | Failed Face ID, invalid passcode, blocked action |

---

## 5. Sound Restraint & Mandatory Accessibility Matrix

* **System Sounds:** Keep audio cues brief, organic, and quiet (`Messages` send swoosh, lock click, `Apple Pay` chime). Never override user music or play sound for routine taps.

### Mandatory Accessibility Safeguards (Non-Negotiable)

| User Setting | Required UI Behavior | Implementation |
| :--- | :--- | :--- |
| **Reduce Motion** | Disable zoom, parallax, bounce, and scroll scrubbing; replace with `0.2s` opacity crossfade | `@media (prefers-reduced-motion: reduce)` · SwiftUI `@Environment(\.accessibilityReduceMotion)` |
| **Reduce Transparency** | Replace `Liquid Glass` / `Vibrancy` blur with solid high-contrast surfaces + `1px` border | `@media (prefers-reduced-transparency: reduce)` · SwiftUI `@Environment(\.accessibilityReduceTransparency)` |
| **Increase Contrast** | Strengthen hairlines (`opaqueSeparator`), deepen secondary label opacity, add crisp button borders | `@media (prefers-contrast: more)` · SwiftUI `colorSchemeContrast == .increased` |
| **Dynamic Type (`AX1–AX5`)** | Text scales up to 200%+; use `min-height` and stack horizontal rows vertically at AX sizes | SwiftUI `ViewThatFits` / `@ScaledMetric`; CSS `rem` + `min-height` (never clip text with fixed `height`) |
| **VoiceOver & Switch Control** | Every icon-only button has an explicit concise label; decorative badges are hidden | `aria-label`, `role="switch"`, `aria-checked`; SwiftUI `.accessibilityLabel(...)` |
| **Differentiate Without Color** | Never rely on color alone for status (pair Red/Green with icons or text labels) | Add checkmark/warning symbols alongside status colors |
