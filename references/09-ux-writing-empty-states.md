# 09. UX Writing, Empty States, Onboarding & Error Recovery (1:1 Apple Copy)

Half of why Apple software feels effortless is **how it speaks**. Apple copy is concise, calm, respectful, and immediately actionable — never robotic, hype-driven, or vague.

---

## 1. Apple Voice & Tone Principles

1. **Be Direct & Concise:** Say what matters in as few words as possible. Cut filler like *"Please note that..."*, *"In order to..."*, or *"Click here to..."*.
2. **Stay Calm & Neutral:** Avoid exclamation marks (`!`) in system UI, alerts, and empty states. Confidence needs no hype.
3. **Use Specific Verbs on Buttons:** Every button names the exact action (`Save`, `Delete`, `Continue`, `Share`, `Turn On`), never generic `OK` or `Yes / No` on decisions.
4. **Speak Like a Helpful Human:** Prefer *"Couldn't connect to iCloud"* over *"Error 503: Remote synchronization handshake failed"*.

---

## 2. Capitalization Rules (1:1 Consistency)

| UI Element | Style | Example |
| :--- | :--- | :--- |
| Navigation & Tab Titles | **Title Case** | `Screen Time`, `Privacy & Security` |
| Buttons & Menu Actions | **Title Case** | `Add to Favorites`, `Move to Trash` |
| `Inset Grouped` Section Headers | **Title Case** or **ALL CAPS** (`13pt`) | `Display & Brightness` / `DISPLAY & BRIGHTNESS` |
| Body Copy & `Inset Grouped` Footers | **Sentence case** | `Changes sync automatically across your devices.` |
| Placeholders & Empty Descriptions | **Sentence case** | `Search notes and attachments` |
| Alert Message Body | **Sentence case** | `This note will be deleted from all your devices.` |

---

## 3. Destructive Alerts & Confirmations (Never `"Are you sure?"`)

```text
+-----------------------------------+
|         Delete 3 Photos?          |  <- 17pt Semibold (exact object + count)
|  These photos will be removed     |  <- 13pt Regular (exact consequence)
|  from iCloud Photos on all your   |
|  devices.                         |
|-----------------------------------|
|     Cancel     |  Delete (Red)    |  <- Cancel left/bottom, Destructive Red right/top
+-----------------------------------+
```

* **Bad (Generic):** Title `"Confirm"`, Body `"Are you sure you want to proceed?"`, Buttons `No` / `Yes`.
* **Apple 1:1:** Title `"Delete Note?"`, Body `"This note will be permanently removed."`, Buttons `Cancel` (plain/bold) / `Delete` (`#FF3B30` red).
* **Skip Confirmation When Reversible:** If the user can undo (`Undo` toast/shake or *Recently Deleted*), execute immediately instead of interrupting with an alert.

---

## 4. Empty States (`ContentUnavailableView` Anatomy)

Never leave a blank white/black void when a list or search has zero items. Mirror Apple's `ContentUnavailableView`:

```text
           (  [48pt Hierarchical SF Symbol]  )   <- tertiary/secondaryLabel
               No Bookmarks Yet                  <- Title 2 (22pt Bold)
         Pages you bookmark appear here          <- Subheadline (15pt secondaryLabel, max 2 lines)
           for quick offline reading.

                (  Add Bookmark  )               <- Single Tinted/Filled capsule CTA (optional)
```

* **Search Empty State:** Use `"No Results for \"Query\""` + `"Check the spelling or try a new search."` — no extra CTA needed unless clearing filters (`Clear Filters`).

---

## 5. The Iconic Apple Welcome Onboarding Sheet

When introducing a new app or major feature, Apple avoids 7-step carousel tours and uses a single clean **Welcome Sheet**:

1. **Hero Title (`Title 1` / `Large Title` centered):** `"Welcome to [App Name]"`
2. **3 Feature Rows (`SF Symbol` leading + Bold Title + 2-line muted description):**
   * `32-36pt` tinted SF Symbol on the left (e.g., `sparkles`, `lock.shield.fill`, `icloud.fill`)
   * Title (`15-17pt Semibold`) + concise explanation (`15pt secondaryLabel`)
3. **Privacy Caption (`Caption 1`, centered):** Brief reassurance (`"Your data stays on your device."`) + optional `About Privacy...` link.
4. **Single Primary CTA (`50pt` full-width `Filled` capsule):** `"Continue"` (never `"Let's Go!!"`).

---

## 6. Permission Pre-Prompts & Loading States

* **Permission Pre-Prompts:** Never fire iOS Location/Camera/Notifications system dialogs cold on launch. Explain *why* first inside an intuitive context screen (`"Get notified when your order ships"` -> `Turn On Notifications`), then trigger the OS dialog.
* **Loading Discipline:** Show real skeleton shapes matching the incoming layout (or Apple's radial spinner for `< 1s` waits) — never generic full-screen spinners blocking navigation chrome.
