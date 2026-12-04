# Device Mockups

Finished screens look best the way designers present them: inside devices, on a scene that shares the product's palette. Use this for example pages, README images, case studies and before/after comparisons. The [direction gallery](../examples/directions.html) uses these frames.

## Rules

1. **Real screens inside.** Put live HTML (or an `<iframe>` of the real page) inside the frame, not a screenshot of a screenshot.
2. **Scene in the palette.** The background is the direction's hue: a tonal gradient of the accent for Dark Pop, the frame grey for Soft Bento, a pastel for Pastel Tiles, the pop colour for Color Pop.
3. **Composition.** Mobile: two or three phones, tilted `−8°` to `12°`, overlapping or cropped by the edge for energy; the main screen is upright and in front. Tablet: one iPad landscape, slightly rotated or on a stand, for dashboards and POS. Web: one laptop or a browser window with a soft shadow.
4. **Light and depth.** One soft shadow per device (`0 40px 80px` at 25–35% of a dark tint of the scene), no reflections, no fake glare.
5. **Scale.** Phone screens at `390×844` CSS px, scaled down with `transform: scale()`; tablet at `1180×820`; laptop at `1440×900`.
6. **Accessibility.** On a live page, a mockup is decoration: give the scene `role="img"` and an `aria-label` that says what the screens show, and keep the real UI reachable elsewhere.

## Phone

```html
<div class="phone"><div class="screen"><!-- 390×844 screen content --></div></div>
```

```css
.phone { position: relative; width: 390px; height: 844px; padding: 12px; border-radius: 56px;
  background: #0B0B0D; box-shadow: inset 0 0 0 2px #2A2A2E, 0 40px 80px rgba(20,10,40,.32); }
.phone .screen { width: 100%; height: 100%; border-radius: 44px; overflow: hidden; background: #fff; position: relative; }
.phone::before { content: ""; position: absolute; top: 24px; left: 50%; z-index: 2; width: 110px; height: 32px;
  margin-left: -55px; border-radius: 20px; background: #0B0B0D; }          /* island */
```

## Tablet (landscape, optional stand)

```css
.tablet { width: 1180px; height: 820px; padding: 18px; border-radius: 44px; background: #111113;
  box-shadow: inset 0 0 0 2px #2C2C30, 0 50px 100px rgba(0,0,0,.28); }
.tablet .screen { width: 100%; height: 100%; border-radius: 28px; overflow: hidden; background: #fff; }
.stand { width: 220px; height: 160px; margin: -8px auto 0; background: linear-gradient(#D9DADD, #B9BBC0);
  clip-path: polygon(38% 0, 62% 0, 100% 100%, 0 100%); }
```

## Laptop

```css
.laptop .lid { width: 1440px; height: 900px; padding: 16px 16px 24px; border-radius: 28px 28px 0 0; background: #111113; }
.laptop .base { width: 1640px; height: 26px; margin-left: -100px; border-radius: 0 0 24px 24px;
  background: linear-gradient(#D6D7DA, #A9ABB0); }
```

## Tilted scene

```css
.scene { position: relative; aspect-ratio: 16 / 10; overflow: hidden; border-radius: 32px;
  background: radial-gradient(80% 90% at 50% 10%, var(--scene-light), var(--scene-dark)); }
.scene .device { position: absolute; transform-origin: center; }
.scene .d1 { left: 6%;  top: 14%; transform: rotate(-9deg) scale(.42); }
.scene .d2 { left: 36%; top: 6%;  transform: rotate(0deg)  scale(.46); z-index: 2; }   /* hero screen */
.scene .d3 { left: 66%; top: 16%; transform: rotate(10deg) scale(.42); }
```

## Screenshots for README and galleries

Render the scene page at `1600×1000`, wait for fonts and images, then capture. Save as WebP at quality 85. Keep the original HTML scene in the repository so the image can be regenerated after the screens change.
