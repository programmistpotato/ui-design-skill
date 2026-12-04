# Device Mockups

Finished screens look best the way designers present them: inside devices, on a scene that shares the product's palette. Use this for example pages, README images, case studies and before/after comparisons. The [direction gallery](../examples/directions.html) uses these frames.

## Rules

1. **Real screens inside.** Put live HTML (or an `<iframe>` of the real page) inside the frame, not a screenshot of a screenshot.
2. **Scene in the palette.** The background is the direction's hue: a tonal gradient of the accent for Dark Pop, the frame grey for Soft Bento, a pastel for Pastel Tiles, the pop colour for Color Pop.
3. **Composition.** Mobile: two or three iPhones, tilted `−8°` to `14°`, one smaller and further back for depth; the main screen in front. Mixed: a MacBook in the centre with iPhones overlapping its corners, each showing a different direction or page. Tablet: one iPad landscape, slightly rotated or on a stand, for dashboards and POS.
4. **Light and depth.** One soft shadow per device (`0 40px 80px` at 25–35% of a dark tint of the scene), no reflections, no fake glare.
5. **Scale.** Phone screens at `390×844` CSS px, scaled down with `transform: scale()`; tablet at `1180×820`; laptop at `1440×900`.
6. **Accessibility.** On a live page, a mockup is decoration: give the scene `role="img"` and an `aria-label` that says what the screens show, and keep the real UI reachable elsewhere.

## iPhone (titanium frame, Dynamic Island, status bar, side keys)

A phone reads as a real iPhone when it has four things: a thin metal edge around a black bezel, the Dynamic Island, a status bar with the time and icons, and the side keys. A plain black rounded rectangle reads as a placeholder.

```html
<div class="iphone">
  <span class="key k-action"></span><span class="key k-up"></span><span class="key k-down"></span><span class="key k-power"></span>
  <div class="iphone-screen" style="--bar:#06070A">                     <!-- the page's top colour -->
    <div class="status dark"><span class="time">9:41</span><span class="island"></span>
      <span class="icons"><i class="sig"></i><i class="wifi"></i><i class="bat"></i></span></div>
    <img src="screen-390x844@2x.webp" alt="">                          <!-- or an <iframe> of the real page -->
  </div>
</div>
```

```css
.iphone { width: 15rem; aspect-ratio: 433 / 882; position: relative; border-radius: 17.5% / 8.6%;
  background: linear-gradient(135deg, #A9AAAF, #4A4B50 14%, #1C1D20 48%, #4A4B50 86%, #B4B5BA);   /* titanium */
  box-shadow: inset 0 0 0 1px rgba(255,255,255,.35), 0 40px 70px rgba(11,12,15,.28); container-type: inline-size; }
.iphone::before { content: ""; position: absolute; inset: 1.4%; border-radius: 16% / 7.9%; background: #050506; }  /* bezel */
.iphone-screen { position: absolute; inset: 3.6%; overflow: hidden; border-radius: 13.6% / 6.5%; background: var(--bar); }
.iphone-screen img { position: absolute; left: 0; bottom: 0; width: 100%; height: 93.4%; object-fit: cover; object-position: top; }
.status { position: absolute; inset: 0 0 auto; height: 6.6%; display: flex; align-items: center; justify-content: space-between;
  padding: 1.5% 8% 0 10%; font: 600 4.6cqw/1 -apple-system, sans-serif; }
.island { position: absolute; top: 18%; left: 50%; width: 31%; height: 64%; transform: translateX(-50%); border-radius: 999px; background: #000; }
.key { position: absolute; width: 1.3%; border-radius: 2px; background: linear-gradient(90deg, #5A5B60, #2A2B2E); }
.k-action { left: -1%; top: 17%; height: 4.4%; } .k-up { left: -1%; top: 24.5%; height: 7.6%; }
.k-down { left: -1%; top: 33.5%; height: 7.6%; } .k-power { right: -1%; top: 27%; height: 11.5%; }
```

Signal, Wi-Fi and battery icons can be small `clip-path` shapes in `currentColor`; see the homepage's `assets/home.css` for a complete set. Capture the screen at `390×844` and device scale 2, through a `390px` iframe if the headless browser enforces a wider minimum window.

## Tablet (landscape, optional stand)

```css
.tablet { width: 1180px; height: 820px; padding: 18px; border-radius: 44px; background: #111113;
  box-shadow: inset 0 0 0 2px #2C2C30, 0 50px 100px rgba(0,0,0,.28); }
.tablet .screen { width: 100%; height: 100%; border-radius: 28px; overflow: hidden; background: #fff; }
.stand { width: 220px; height: 160px; margin: -8px auto 0; background: linear-gradient(#D9DADD, #B9BBC0);
  clip-path: polygon(38% 0, 62% 0, 100% 100%, 0 100%); }
```

## MacBook (notch, aluminium base with the opening lip)

```html
<div class="macbook"><div class="mb-lid"><span class="mb-notch"></span><img src="screen-1280x800.webp" alt=""></div><div class="mb-base"></div></div>
```

```css
.mb-lid { position: relative; padding: 1.5% 1.5% 2.2%; border-radius: 3% 3% 0 0 / 4.6% 4.6% 0 0; background: #0B0B0D;
  box-shadow: inset 0 0 0 1.5px #4A4B50, inset 0 0 0 3px #0B0B0D, 0 50px 100px rgba(11,12,15,.22); }
.mb-notch { position: absolute; top: 1.5%; left: 50%; width: 11%; height: 3.2%; transform: translateX(-50%);
  border-radius: 0 0 .6rem .6rem; background: #0B0B0D; }
.mb-base { position: relative; height: 1.3rem; margin: 0 -7.5%; border-radius: 0 0 1.4rem 1.4rem / 0 0 100% 100%;
  background: linear-gradient(180deg, #F0F1F4, #D3D5DA 38%, #A9ACB2); box-shadow: inset 0 1px 0 #fff, 0 26px 40px rgba(11,12,15,.18); }
.mb-base::before { content: ""; position: absolute; top: 0; left: 50%; width: 15%; height: 45%; transform: translateX(-50%);
  border-radius: 0 0 .7rem .7rem; background: linear-gradient(180deg, #BCBFC5, #D9DBDF); }
```

Do not print brand names or logos on the devices.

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
