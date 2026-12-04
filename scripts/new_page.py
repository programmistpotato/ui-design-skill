#!/usr/bin/env python3
"""Start a page that already looks finished: a direction, a composition and the UI kit.

    python3 scripts/new_page.py out/ --direction dark-pop --layout bento --title "Ringside"
    python3 scripts/new_page.py src/ --direction soft-bento --layout dashboard --react

Writes index.html (or App.tsx with --react), kit.css and directions.css into the folder.
Layouts: split, bento, stage, mosaic, dashboard. Replace the placeholder content with the
product's own words, data and imagery, then run the polish critique.
"""
import argparse
import re
import shutil
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
KIT = ROOT / "templates/ui-kit"
FONTS = {
    "Onest": "Onest:wght@300;400;500;600", "Inter Tight": "Inter+Tight:wght@300;400;500;600",
    "Manrope": "Manrope:wght@500;600;700;800", "Golos Text": "Golos+Text:wght@400;500;600", "Unbounded": "Unbounded:wght@600;700",
}
DIRECTIONS = re.findall(r'^\[data-direction="([a-z-]+)"\]\s*\{', (KIT / "directions.css").read_text(), re.M)

LAYOUTS = {
    "split": """
<section class="k-bento" style="grid-template-columns: minmax(0,5fr) minmax(0,7fr)">
  <div class="k-card k-rise" style="justify-content: space-between; min-height: 28rem">
    <span class="k-chip"><span class="dot"></span>{eyebrow}</span>
    <h1 class="k-display">{title} <span class="soft">{subtitle}</span></h1>
    <p class="k-lead">{lead}</p>
    <div class="k-cluster"><a class="k-btn accent" href="#">{cta}<span class="k-ic" aria-hidden="true">↗</span></a><a class="k-btn soft" href="#">Learn more</a></div>
  </div>
  <figure class="k-card t1 k-rise" style="--d:100ms; margin: 0; min-height: 28rem; justify-content: flex-end">
    <!-- Replace with a real photo or a 3D canvas; keep one chip overlapping it. -->
    <span class="k-chip" style="align-self: flex-start">Signature detail</span>
  </figure>
</section>""",
    "bento": """
<section class="k-bento">
  <div class="k-card span-2 tall k-rise" style="justify-content: space-between">
    <span class="k-chip"><span class="dot"></span>{eyebrow}</span>
    <h1 class="k-display">{title} <span class="soft">{subtitle}</span></h1>
    <p class="k-lead">{lead}</p>
    <a class="k-btn accent" href="#" style="align-self: flex-start">{cta}<span class="k-ic" aria-hidden="true">↗</span></a>
  </div>
  <div class="k-card t1 span-2 k-rise" style="--d:80ms; min-height: 16rem"><!-- big visual --></div>
  <div class="k-card dark k-rise" style="--d:140ms"><p class="k-label">Key number</p><p class="k-num">38<small>min</small></p></div>
  <div class="k-card k-rise" style="--d:200ms"><p class="k-label">Trend</p><p class="k-num">22<small>min</small></p>
    <div class="k-bars" aria-hidden="true"><i style="height:70%"></i><i style="height:62%"></i><i style="height:55%"></i><i style="height:50%"></i><i class="now" style="height:40%"></i></div></div>
</section>""",
    "stage": """
<section style="display: grid; justify-items: center; text-align: center; gap: 1.1rem; padding-top: 4rem">
  <span class="k-chip k-rise">{eyebrow}</span>
  <h1 class="k-display k-rise" style="--d:80ms; max-width: 16ch">{title} <span class="soft">{subtitle}</span></h1>
  <p class="k-lead k-rise" style="--d:160ms">{lead}</p>
  <div class="k-cluster k-rise" style="--d:240ms; justify-content: center"><a class="k-btn primary" href="#">{cta}<span class="k-ic" aria-hidden="true">↗</span></a></div>
  <div class="k-frame k-rise" style="--d:320ms; width: 100%; aspect-ratio: 16/8"><!-- product image or 3D canvas --></div>
</section>""",
    "mosaic": """
<header class="k-between" style="margin-bottom: var(--gap)"><h1 class="k-title">{title} <span class="soft">{subtitle}</span></h1><button class="k-circle dark" aria-label="Add">+</button></header>
<section class="k-bento" style="grid-template-columns: repeat(3, minmax(0, 1fr))">
  <div class="k-card t1 tall k-rise"><p class="k-label">Today</p><p class="k-num">7<small>/12</small></p>
    <div class="k-meter" aria-hidden="true"><i class="on"></i><i class="on"></i><i class="on"></i><i class="on"></i><i class="on"></i><i class="on"></i><i class="on"></i><i></i><i></i><i></i><i></i><i></i></div></div>
  <div class="k-card t2 k-rise" style="--d:80ms"><p class="k-label">Focus</p><p class="k-num">2<small>h</small> 40<small>m</small></p></div>
  <div class="k-card t3 k-rise" style="--d:140ms"><p class="k-label">Next · 14:00</p><div class="k-stack"><span class="k-avatar">NR</span><span class="k-avatar">JO</span><span class="k-avatar">+3</span></div></div>
  <div class="k-card span-2 k-rise" style="--d:200ms"><div class="k-row"><span class="k-avatar">1</span><div class="grow"><b>First task</b><span>09:30</span></div></div><div class="k-row"><span class="k-avatar">2</span><div class="grow"><b>Second task</b><span>11:00</span></div></div></div>
</section>""",
    "dashboard": """
<div style="display: grid; grid-template-columns: 4.5rem minmax(0,1fr); gap: var(--gap)">
  <nav class="k-card" style="align-items: center; padding: 1rem .6rem" aria-label="Main"><button class="k-circle dark" aria-label="Home">⌂</button><button class="k-circle" aria-label="Reports">▤</button><button class="k-circle" aria-label="Settings">⚙</button></nav>
  <main style="display: grid; gap: var(--gap)">
    <header class="k-between"><h1 class="k-title">{title} <span class="soft">{subtitle}</span></h1><div class="k-tabs"><button aria-pressed="true">Week</button><button aria-pressed="false">Month</button></div></header>
    <div class="k-bento">
      <div class="k-card dark k-rise"><p class="k-label">Revenue</p><p class="k-num">€48.2<small>k</small></p><span class="k-delta">+6.1%</span></div>
      <div class="k-card k-rise" style="--d:60ms"><p class="k-label">Orders</p><p class="k-num">1,284</p><span class="k-delta">+3.2%</span></div>
      <div class="k-card k-rise" style="--d:120ms"><p class="k-label">Refunds</p><p class="k-num">18</p><span class="k-delta down">+2</span></div>
      <div class="k-card t1 k-rise" style="--d:180ms"><p class="k-label">Goal</p><div class="k-ring" style="--v:72" aria-hidden="true"></div></div>
      <div class="k-card span-2 k-rise" style="--d:240ms"><div class="k-card-head"><h3>This week</h3></div><div class="k-bars" aria-hidden="true"><i style="height:50%"></i><i style="height:64%"></i><i style="height:58%"></i><i style="height:72%"></i><i style="height:60%"></i><i style="height:80%"></i><i class="now" style="height:92%"></i></div></div>
      <div class="k-card span-2 k-rise" style="--d:300ms"><div class="k-card-head"><h3>Latest</h3></div><div class="k-row"><span class="k-avatar">AV</span><div class="grow"><b>Order 4410</b><span>2 min ago</span></div><b>€86.40</b></div><div class="k-row"><span class="k-avatar">KS</span><div class="grow"><b>Order 4409</b><span>9 min ago</span></div><b>€142.00</b></div></div>
    </div>
  </main>
</div>""",
}


def fonts_for(direction: str) -> list[str]:
    css = (KIT / "directions.css").read_text()
    block = re.search(rf'^\[data-direction="{direction}"\]\s*\{{(.*?)\n\}}', css, re.S | re.M).group(1)
    return [f for f in FONTS if f'"{f}"' in block] or ["Onest"]


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("out", type=Path)
    ap.add_argument("--direction", default="soft-bento", choices=DIRECTIONS)
    ap.add_argument("--layout", default="bento", choices=list(LAYOUTS))
    ap.add_argument("--title", default="Know where to go")
    ap.add_argument("--subtitle", default="before you arrive.")
    ap.add_argument("--lead", default="One sentence on what the visitor gets, in the product's own words.")
    ap.add_argument("--eyebrow", default="Open today")
    ap.add_argument("--cta", default="Get started")
    ap.add_argument("--react", action="store_true", help="write App.tsx instead of index.html")
    a = ap.parse_args()

    a.out.mkdir(parents=True, exist_ok=True)
    for f in ("kit.css", "directions.css"):
        shutil.copy(KIT / f, a.out / f)
    body = LAYOUTS[a.layout].format(title=a.title, subtitle=a.subtitle, lead=a.lead, eyebrow=a.eyebrow, cta=a.cta)
    families = "&".join("family=" + FONTS[f] for f in fonts_for(a.direction))
    font_url = f"https://fonts.googleapis.com/css2?{families}&display=swap"

    if a.react:
        jsx = body.replace('class="', 'className="').replace("<!--", "{/*").replace("-->", "*/}")
        jsx = re.sub(r'style="([^"]*)"', lambda m: "style={{" + ", ".join(
            f"{'--' + k[2:] if k.startswith('--') else re.sub(r'-([a-z])', lambda x: x.group(1).upper(), k.strip())!r}: {v.strip()!r}"
            for k, v in (p.split(":", 1) for p in m.group(1).split(";") if ":" in p)) + "}}", jsx)
        (a.out / "App.tsx").write_text(
            f"// Direction: {a.direction} · layout: {a.layout}. Add to index.html: <link rel=\"stylesheet\" href=\"{font_url}\">\n"
            f"// and set <html data-direction=\"{a.direction}\">.\nimport './kit.css'\nimport './directions.css'\n\n"
            f"export function App() {{\n  return (\n    <div style={{{{ width: 'min(100% - 1.5rem, 76rem)', margin: '0 auto', padding: '1.5rem 0 4rem' }}}}>{jsx}\n    </div>\n  )\n}}\n")
        print(f"Wrote {a.out}/App.tsx, kit.css, directions.css ({a.direction}, {a.layout})")
        return

    (a.out / "index.html").write_text(f"""<!doctype html>
<html lang="en" data-direction="{a.direction}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>{a.title}</title>
  <!-- <design-lock> Direction: {a.direction} · Hero: {a.layout} · Signature: replace this line </design-lock> -->
  <link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link rel="stylesheet" href="{font_url}">
  <link rel="stylesheet" href="kit.css">
  <link rel="stylesheet" href="directions.css">
  <style>body {{ margin: 0; min-height: 100vh; }} .page {{ width: min(100% - 1.5rem, 76rem); margin: 0 auto; padding: 1.5rem 0 4rem; }}</style>
</head>
<body>
<div class="page">{body}
</div>
</body>
</html>
""")
    print(f"Wrote {a.out}/index.html, kit.css, directions.css ({a.direction}, {a.layout})")


if __name__ == "__main__":
    main()
