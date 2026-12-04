# Implementation and stacks

## Choose by capability

1. **Start in the project.** Check the package manifest and lockfile, component folders, theming, and the real entry point. Follow existing dependencies and component conventions. Reopen official docs for the installed version before using an unfamiliar API.
2. **Use platform behavior for straightforward controls.** Use buttons, links, label/input pairs, radio groups, details, and tables where they fit. Add a headless primitive when a control needs reliable focus return, typeahead, selection logic, or popover positioning.
3. **Choose one owner for each concern.** A dialog gets its behavior from one primitive. A table gets sorting and paging from one layer. Keep data fetching, presentation and client-side UI state where the existing architecture expects them.
4. **Keep enhancement progressive.** Start with a usable layout and clear states. Add motion, animation libraries, or complex visuals for a specific interaction. Prefer CSS transitions or the Web Animations API for small changes.

## Decide what the interaction needs

For a comparison, a native range input can provide keyboard and touch control with one state value. Use that value to update the visible split and a meaningful accessible value. Keep the final preview usable when JavaScript or motion is disabled.

For a searchable selector over remote data, reuse the existing combobox primitive and keep data fetching separate. Specify how focus, loading, no results, and errors work before replacing the control. Keep the user’s input when a request can be retried.

For a form with unsaved edits, compare current values to the saved state. Keep keyboard focus stable when Save changes state and give confirmation in text. Preview changes locally when the user can still discard them.

## New projects

When the user names no stack, build with **React + TypeScript + Vite** (`npm create vite@latest app -- --template react-ts`). Choose **Next.js** when the site needs routing, server rendering or SEO. Use a single HTML file only when asked for one or for a throwaway prototype. Use the CSS approach the user prefers; for a new Tailwind project, follow the installed Tailwind version's setup.

For 3D, WebGL or three.js, use React Three Fiber with drei, following [craft-3d-web](../skills/craft-3d-web/SKILL.md) and the [starter project](../templates/react-three-starter/).

## Options by ecosystem

| Context | Starting point | Add when the interaction warrants it |
| :--- | :--- | :--- |
| Static page or prototype | Semantic HTML, CSS custom properties, Grid/Flexbox | A small script for filtering, disclosure, comparison, or clipboard feedback |
| React, Next.js, Vite | Existing component system. For a new Tailwind project, [shadcn/ui](https://ui.shadcn.com/docs) can supply editable component source. | [Base UI](https://base-ui.com/react/overview/quick-start) or [React Aria](https://react-aria.adobe.com/) for accessible primitives. [Motion](https://motion.dev/docs/react) for coordinated layout, gestures, or exit transitions. |
| Vue or Nuxt | Existing components and native Vue transitions | [Reka UI](https://www.reka-ui.com/) for headless interaction primitives |
| Svelte or SvelteKit | Existing components and native Svelte transitions | [Bits UI](https://bits-ui.com/docs/introduction) for headless interaction primitives |
| 3D, WebGL, product viewers | `three` through [React Three Fiber](https://r3f.docs.pmnd.rs/) and [drei](https://drei.docs.pmnd.rs/) | [@react-three/postprocessing](https://react-postprocessing.docs.pmnd.rs/) for SMAA or AO; `maath` easing; glTF via [glTF Transform](https://gltf-transform.dev/) and [gltfjsx](https://github.com/pmndrs/gltfjsx) |
| React Native or Expo | Platform controls, native navigation, and the project theme | [Reanimated](https://docs.expo.dev/versions/latest/sdk/reanimated/) for gesture-driven or coordinated cross-screen motion |
| SwiftUI, Jetpack Compose, Flutter | Native controls, platform navigation, semantics, and theme | Framework animation and accessibility APIs for the interaction at hand |

For data-heavy screens, a semantic table is a good starting point. Use [TanStack Table](https://tanstack.com/table/latest) when sorting, filtering, grouping, or pagination benefit from a headless state model. Provide the table’s semantics, sort announcements, and keyboard behavior in the rendered UI. Add virtualization for demonstrated performance needs and verify that users can still reach and understand rows.

## Integrate with the design system

- Map visual choices to semantic tokens such as canvas, surface, foreground, muted foreground, border, accent, focus, and status. Reuse an existing token even if its name differs. For Tailwind projects, use the theme/config approach supported by the installed version.
- Build around existing component variants. Add a reusable variant when a pattern genuinely repeats. Start with one established icon family and pair unfamiliar icons with a text label.
- Preserve SSR and hydration behavior. Keep the interactive client boundary as small as the workflow allows. Use available package and build commands to verify integration.
- Inspect responsive content before adding breakpoints. Try Grid or Flexbox for reflow, wrap controls, keep readable line lengths, and allow horizontal scrolling within genuinely wide data tables.

## Verify the interaction

- Follow the main flow with keyboard and touch. Check selected, disabled, busy, empty, and recovery states where they exist. Test focus entry and return for overlays.
- Confirm errors remain visible near the affected control, inputs survive a recoverable failure, and success is communicated in words as well as color.
- Check narrow widths, zoom, long values, contrast, and reduced motion. For a new dependency, verify the component in the installed framework and test its behavior with the project’s styling.
