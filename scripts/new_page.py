#!/usr/bin/env python3
"""Start a page that already looks finished: a direction, a composition and the UI kit.

    python3 scripts/new_page.py out/ --direction dark-pop --layout bento --title "Ringside"
    python3 scripts/new_page.py src/ --direction soft-bento --layout dashboard --react

Writes index.html (or App.tsx with --react), kit.css and directions.css into the folder.
Layouts: split, bento, stage, mosaic, dashboard. Replace the placeholder content with the
product's own words, data and imagery, then run the self-check: scripts/audit_page.mjs.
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
<section class="k-bento split">
  <div class="k-card k-rise" style="justify-content: space-between; min-height: 28rem">
    <span class="k-chip"><span class="dot"></span>{eyebrow}</span>
    <h1 class="k-display">{title} <span class="soft">{subtitle}</span></h1>
    <p class="k-lead">{lead}</p>
    <div class="k-cluster"><a class="k-btn accent" href="#">{cta}<span class="k-ic" aria-hidden="true">↗</span></a><a class="k-btn soft" href="#">See how it works</a></div>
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
<section class="k-stage">
  <span class="k-chip k-rise">{eyebrow}</span>
  <h1 class="k-display k-rise" style="--d:80ms; max-width: 16ch">{title} <span class="soft">{subtitle}</span></h1>
  <p class="k-lead k-rise" style="--d:160ms">{lead}</p>
  <div class="k-cluster k-rise" style="--d:240ms; justify-content: center"><a class="k-btn primary" href="#">{cta}<span class="k-ic" aria-hidden="true">↗</span></a></div>
  <div class="k-frame k-rise" style="--d:320ms; width: 100%; aspect-ratio: 16/8"><!-- product image or 3D canvas --></div>
</section>""",
    "mosaic": """
<header class="k-between" style="margin-bottom: var(--gap)"><h1 class="k-title">{title} <span class="soft">{subtitle}</span></h1><button class="k-circle dark" aria-label="Add">+</button></header>
<section class="k-bento thirds">
  <div class="k-card t1 tall k-rise"><p class="k-label">Today</p><p class="k-num">7<small>/12</small></p>
    <div class="k-meter" aria-hidden="true"><i class="on"></i><i class="on"></i><i class="on"></i><i class="on"></i><i class="on"></i><i class="on"></i><i class="on"></i><i></i><i></i><i></i><i></i><i></i></div></div>
  <div class="k-card t2 k-rise" style="--d:80ms"><p class="k-label">Focus</p><p class="k-num">2<small>h</small> 40<small>m</small></p></div>
  <div class="k-card t3 k-rise" style="--d:140ms"><p class="k-label">Next · 14:00</p><div class="k-stack"><span class="k-avatar">NR</span><span class="k-avatar">JO</span><span class="k-avatar">+3</span></div></div>
  <div class="k-card span-2 k-rise" style="--d:200ms"><div class="k-row"><span class="k-avatar">1</span><div class="grow"><b>First task</b><span>09:30</span></div></div><div class="k-row"><span class="k-avatar">2</span><div class="grow"><b>Second task</b><span>11:00</span></div></div></div>
</section>""",
    "dashboard": """
<div class="k-rail">
  <nav class="k-card" aria-label="Main"><a class="k-circle dark" href="#" aria-current="page" aria-label="Home">{home}</a><a class="k-circle" href="#" aria-label="Reports">{reports}</a><a class="k-circle" href="#" aria-label="Settings">{settings}</a></nav>
  <div style="display: grid; align-content: start; gap: var(--gap)">
    <header class="k-between"><h1 class="k-title">{title} <span class="soft">{subtitle}</span></h1>{tabs}</header>
    <div class="k-bento">
      <div class="k-card dark k-rise"><p class="k-label">Revenue</p><p class="k-num">€48.2<small>k</small></p><span class="k-delta">+6.1%</span></div>
      <div class="k-card k-rise" style="--d:60ms"><p class="k-label">Orders</p><p class="k-num">1,284</p><span class="k-delta">+3.2%</span></div>
      <div class="k-card k-rise" style="--d:120ms"><p class="k-label">Refunds</p><p class="k-num">18</p><span class="k-delta down">+2</span></div>
      <div class="k-card t1 k-rise" style="--d:180ms"><p class="k-label">Goal</p><div class="k-ring" style="--v:72" aria-hidden="true"></div></div>
      <div class="k-card span-2 k-rise" style="--d:240ms"><div class="k-card-head"><h2>This week</h2></div><div class="k-bars" aria-hidden="true"><i style="height:50%"></i><i style="height:64%"></i><i style="height:58%"></i><i style="height:72%"></i><i style="height:60%"></i><i style="height:80%"></i><i class="now" style="height:92%"></i></div></div>
      <div class="k-card span-2 k-rise" style="--d:300ms"><div class="k-card-head"><h2>Latest</h2></div><div class="k-row"><span class="k-avatar">AV</span><div class="grow"><b>Order 4410</b><span>2 min ago</span></div><b>€86.40</b></div><div class="k-row"><span class="k-avatar">KS</span><div class="grow"><b>Order 4409</b><span>9 min ago</span></div><b>€142.00</b></div></div>
    </div>
  </div>
</div>""",
}


ICON = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">{}</svg>'
ICONS = {
    "home": ICON.format('<path d="M4 11 12 4l8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z"/>'),
    "reports": ICON.format('<path d="M5 20V10M12 20V4M19 20v-7"/>'),
    "settings": ICON.format('<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>'),
}
TABS = '<div class="k-tabs"><button aria-pressed="true">Week</button><button aria-pressed="false">Month</button></div>'
TABS_JS = """<script>
  // Tabs answer from the start; load the data for the chosen period here.
  document.querySelectorAll('.k-tabs').forEach((t) => t.addEventListener('click', (e) => {
    const on = e.target.closest('button'); if (!on) return
    for (const b of t.children) b.setAttribute('aria-pressed', String(b === on))
  }))
</script>
"""
TABS_TSX = """function Tabs({ items }: { items: string[] }) {
  const [on, setOn] = useState(items[0])
  return <div className="k-tabs">{items.map((i) => <button key={i} aria-pressed={i === on} onClick={() => setOn(i)}>{i}</button>)}</div>
}

"""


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
    ap.add_argument("--cta", default="Book a visit", help="a verb about the task, not \"Get started\"")
    ap.add_argument("--react", action="store_true", help="write App.tsx instead of index.html")
    a = ap.parse_args()

    a.out.mkdir(parents=True, exist_ok=True)
    for f in ("kit.css", "directions.css"):
        shutil.copy(KIT / f, a.out / f)
    body = LAYOUTS[a.layout].format(title=a.title, subtitle=a.subtitle, lead=a.lead, eyebrow=a.eyebrow, cta=a.cta, tabs="<!--tabs-->", **ICONS)
    tabbed = "<!--tabs-->" in body
    families = "&".join("family=" + FONTS[f] for f in fonts_for(a.direction))
    font_url = f"https://fonts.googleapis.com/css2?{families}&display=swap"

    if a.react:
        jsx = body.replace("<!--tabs-->", "<Tabs items={['Week', 'Month']} />").replace('class="', 'className="').replace("<!--", "{/*").replace("-->", "*/}")
        jsx = re.sub(r'style="([^"]*)"', lambda m: "style={{" + ", ".join(
            f"{'--' + k[2:] if k.startswith('--') else re.sub(r'-([a-z])', lambda x: x.group(1).upper(), k.strip())!r}: {v.strip()!r}"
            for k, v in (p.split(":", 1) for p in m.group(1).split(";") if ":" in p)) + "}}", jsx)
        jsx = re.sub(r'\bstroke-(width|linecap|linejoin)=', lambda m: "stroke" + m.group(1).capitalize() + "=", jsx)
        (a.out / "App.tsx").write_text(
            f"// Direction: {a.direction} · layout: {a.layout}. Add to index.html: <link rel=\"stylesheet\" href=\"{font_url}\">\n"
            f"// and set <html data-direction=\"{a.direction}\">.\n{"import { useState } from 'react'" + chr(10) if tabbed else ''}import './kit.css'\nimport './directions.css'\n\n{TABS_TSX if tabbed else ''}"
            f"export function App() {{\n  return (\n    <main style={{{{ width: 'min(100% - 1.5rem, 76rem)', margin: '0 auto', padding: '1.5rem 0 4rem' }}}}>{jsx}\n    </main>\n  )\n}}\n")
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
<main class="page">{body.replace("<!--tabs-->", TABS)}
</main>
{TABS_JS if tabbed else ""}</body>
</html>
""")
    print(f"Wrote {a.out}/index.html, kit.css, directions.css ({a.direction}, {a.layout})")


if __name__ == "__main__":
    main()
