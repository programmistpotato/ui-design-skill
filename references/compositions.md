# Compositions

Ready layouts for the hero and dashboard patterns named in [polish](../skills/craft-polish/SKILL.md), built from the [UI kit](../templates/ui-kit/README.md). Copy one, replace the content with the product's own, then change one thing so it belongs to this product (an image, a chart, the signature detail). See them live in the [kit demo](../templates/ui-kit/index.html).

Columns come from classes (`split`, `thirds`, `k-rail`, `k-stage`) because the kit collapses them on phones. An inline `grid-template-columns` beats that rule and leaves two columns on a 390px screen.

## H1 Split: copy left, visual right

```html
<section class="k-bento split">
  <div class="k-card" style="justify-content: space-between; min-height: 26rem">
    <span class="k-chip"><span class="dot"></span>Open today until 22:00</span>
    <h1 class="k-display">Rooms by the water, <span class="soft">boards by the door.</span></h1>
    <p class="k-lead">One sentence on what the visitor gets and why now.</p>
    <a class="k-btn primary" href="#book">Check dates<span class="k-ic">↗</span></a>
  </div>
  <figure class="k-card" style="padding: 0; overflow: hidden">
    <img src="hero.webp" alt="…" style="width: 100%; height: 100%; object-fit: cover">
    <span class="k-chip" style="position: absolute; left: 1rem; bottom: 1rem">€142 / night</span>
  </figure>
</section>
```

## H2 Bento: headline card + big visual + two stats

```html
<section class="k-bento">
  <div class="k-card span-2 tall">…headline, lead, actions…</div>
  <div class="k-card t1 span-2">…3D canvas or photo with anchored chips…</div>
  <div class="k-card dark"><p class="k-label">Emergency wait</p><p class="k-num">38<small>min</small></p></div>
  <div class="k-card"><p class="k-label">Urgent care</p><p class="k-num">22<small>min</small></p>
    <div class="k-bars"><i style="height:60%"></i>…<i class="now" style="height:40%"></i></div></div>
</section>
```

## H3 Mosaic: greeting and coloured tiles (apps)

```html
<header class="k-between"><h1 class="k-title">Good morning, Nadia <span class="soft">Tuesday, 8 December</span></h1>
  <button class="k-circle dark" aria-label="New task">+</button></header>
<section class="k-bento thirds">
  <div class="k-card t1 tall"><p class="k-label">Today</p><p class="k-num">7<small>/12</small></p><div class="k-meter">…</div></div>
  <div class="k-card t2"><p class="k-label">Focus</p><p class="k-num">2<small>h</small> 40<small>m</small></p></div>
  <div class="k-card t3"><p class="k-label">Review · 14:00</p><div class="k-stack">…</div></div>
  <div class="k-card span-2">…task rows…</div>
</section>
```

## H4 Stage: centred type, product below

```html
<section class="k-stage">
  <span class="k-chip">New · Orb One</span>
  <h1 class="k-display">Sound in every direction. <span class="soft">Room for nothing else.</span></h1>
  <p class="k-lead">…</p>
  <div class="k-frame" style="width: 100%; aspect-ratio: 16/8">…product image or 3D canvas…</div>
</section>
```

## H5 Block: one colour block with an object crossing its edge

Use `data-direction="color-pop"`: the canvas is the colour. Put a white `k-card` or a photo positioned so it overlaps the bottom edge of the block by 15–25%.

## H6 Sky: huge condition word, glass stack

Use `data-direction="airy-glass"`: a `k-display` at 8–10rem for the number or place, then two or three `k-card`s that pick up the glass.

## D1 Rail dashboard

```html
<div class="k-rail">
  <nav class="k-card" aria-label="Main">…k-circle links…</nav>
  <main style="display: grid; align-content: start; gap: var(--gap)">
    <header class="k-between"><h1 class="k-title">Overview</h1><div class="k-tabs">…</div></header>
    <div class="k-bento">…four KPI cards with k-num and k-delta…</div>
    <div class="k-bento"><div class="k-card span-2">…chart…</div><div class="k-card span-2">…rows…</div></div>
  </main>
</div>
```

## D2 Dark hero card

The first card is `k-card t1` in Dark Pop or `k-card dark` elsewhere, holding the one number that matters; everything else is lighter and smaller.

## D4 POS and D5 floor plan

POS: `4.5rem minmax(0, 1fr) 22rem` in a class of its own (stacked below 900px, with the ticket as a bottom sheet), with a category rail, a grid of item photos (`k-card` with image, name, price) and a ticket `k-card` with `k-row`s, totals and one full-width `k-btn accent`. Floor plan: tables as absolutely placed `k-circle`s or rounded rectangles, coloured by status with a legend in `k-chip`s.

## M1–M3 Mobile

Build at 390 px wide: one hero card (M1 tonal card with the number, M2 huge score with a `k-meter`, M3 onboarding with an image and a two-weight headline), a horizontal row of `k-chip`s, a list of `k-row`s, and a floating `k-tabs` dock at the bottom.
