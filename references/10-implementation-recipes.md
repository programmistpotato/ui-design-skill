# 10. Production Implementation Recipes (Web CSS, Tailwind v4 & SwiftUI)

Copy-paste recipes implementing Apple's hardest-to-fake mechanics 1:1.

---

## Recipe 1: Collapsing `Large Title` -> `Inline Title` (HTML/CSS/JS)

### CSS
```css
.nav-bar {
  position: sticky;
  top: 0;
  height: 44px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 16px;
  z-index: 30;
  transition: background 240ms cubic-bezier(0.25, 0.1, 0.25, 1.0);
}
.nav-bar.scrolled {
  background: var(--apple-glass-bg);
  -webkit-backdrop-filter: blur(22px) saturate(180%);
  backdrop-filter: blur(22px) saturate(180%);
  border-bottom: 0.5px solid var(--apple-separator);
}
.nav-inline-title {
  position: absolute;
  left: 50%;
  transform: translateX(-50%) translateY(4px);
  font-size: 17px;
  font-weight: 600;
  letter-spacing: -0.024em;
  opacity: 0;
  transition: opacity 220ms ease, transform 220ms cubic-bezier(0.2, 0.8, 0.2, 1.0);
}
.nav-bar.scrolled .nav-inline-title {
  opacity: 1;
  transform: translateX(-50%) translateY(0);
}
```

### JS Scroll Hook
```js
scrollContainer.addEventListener("scroll", () => {
  navBar.classList.toggle("scrolled", scrollContainer.scrollTop > 32);
});
```

---

## Recipe 2: Stacked Modal `Sheet` with `scale(0.92)` Root Pushback

```css
.app-root {
  transform-origin: center top;
  transition: transform 420ms cubic-bezier(0.25, 0.1, 0.25, 1.0),
              border-radius 420ms cubic-bezier(0.25, 0.1, 0.25, 1.0),
              filter 420ms cubic-bezier(0.25, 0.1, 0.25, 1.0);
}
.app-root.sheet-open {
  transform: scale(0.92) translateY(14px);
  border-radius: 26px;
  filter: brightness(0.86);
}
.ios-sheet {
  position: fixed;
  inset: auto 0 0 0;
  height: 78vh;
  border-radius: 38px 38px 0 0;
  background: var(--apple-bg-grouped-secondary);
  transform: translateY(102%);
  transition: transform 420ms cubic-bezier(0.25, 0.1, 0.25, 1.0);
}
.ios-sheet.open { transform: translateY(0); }
.sheet-grabber {
  width: 36px; height: 5px; border-radius: 9999px;
  background: var(--apple-label-tertiary); margin: 8px auto 14px;
}
```

---

## Recipe 3: Concentric Geometry in CSS & Tailwind v4

Import [`resources/apple-tailwind.css`](../resources/apple-tailwind.css) in your stylesheet to unlock Apple's semantic tokens and `@utility` helpers:

```html
<div class="apple-concentric bg-white dark:bg-[#1C1C1E] shadow-apple-card" style="--r-outer: 28px; --r-pad: 16px;">
  <div class="apple-concentric-inner bg-[#F2F2F7] dark:bg-[#2C2C2E] p-3">
    Inner radius automatically resolves to 12px (28px - 16px).
  </div>
</div>
```

---

## Recipe 4: `Liquid Glass` Floating Pill Bar (Chrome Only)

```css
.floating-glass-pill {
  background: var(--apple-glass-bg);
  -webkit-backdrop-filter: blur(24px) saturate(180%);
  backdrop-filter: blur(24px) saturate(180%);
  border: 0.5px solid var(--apple-glass-border);
  box-shadow: var(--apple-glass-specular), var(--apple-glass-shadow);
  border-radius: 9999px;
}

@media (prefers-reduced-transparency: reduce) {
  .floating-glass-pill {
    -webkit-backdrop-filter: none;
    backdrop-filter: none;
    background: var(--apple-glass-solid-fallback);
  }
}
```

---

## Recipe 5: Native SwiftUI 3-Column `NavigationSplitView` + `ContentUnavailableView`

```swift
struct WorkspaceSplitView: View {
    @State private var selectedFolder: String? = "All Notes"
    @State private var selectedItem: String?
    @State private var showInspector = true

    var body: some View {
        NavigationSplitView {
            List(["All Notes", "Design System", "Archive"], id: \.self, selection: $selectedFolder) { folder in
                Label(folder, systemImage: "folder")
            }
            .navigationTitle("Folders")
        } content: {
            List(["HIG 2026 Spec", "Liquid Glass Rules"], id: \.self, selection: $selectedItem) { item in
                Text(item)
            }
            .navigationTitle(selectedFolder ?? "Notes")
        } detail: {
            if let selectedItem {
                Text(selectedItem)
                    .font(.title.bold())
                    .inspector(isPresented: $showInspector) {
                        Text("Inspector Properties")
                            .inspectorColumnWidth(min: 240, ideal: 260, max: 300)
                    }
            } else {
                ContentUnavailableView(
                    "No Note Selected",
                    systemImage: "doc.text",
                    description: Text("Select a note from the list to view or edit it.")
                )
            }
        }
    }
}
```
