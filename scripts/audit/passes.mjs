// One function per pass of the audit. Each drives a page from outside and leaves its findings in the page's kit.
import { writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { sleep } from './chrome.mjs'
import { init, makeKit } from './page_kit.mjs'
import { measure, structure } from './page_checks.mjs'
import { craft, makeLayout, quick, reach, spacing } from './page_layout.mjs'
import { makeActions } from './page_actions.mjs'

const A = 'window.__uiAudit'
const call = (page, name, ...args) => page.eval(A + '.' + name + '(' + args.map((a) => JSON.stringify(a)).join(',') + ')')
const add = (page, level, rule, msg, ref, extra) => page.eval('(' + ((l, r, m, refs, x) => { const K = window.__uiAudit.kit; K.add(l, r, m, refs.map((i) => K.refs[i]), x); return 1 }) + ')(' + [level, rule, msg, [ref ?? []].flat(), extra || {}].map((a) => JSON.stringify(a)).join(',') + ')')
const quote = (list, n = 5) => list.slice(0, n).map((s) => '"' + s + '"').join(', ') + (list.length > n ? ' and ' + (list.length - n) + ' more' : '')

// ---------- opening a page ----------
export async function ready(page) {
  const { w, h } = page.view
  await page.eval('(() => { const A = window.__uiAudit; A.view = ' + JSON.stringify({ w, h }) + '; if (!A.kit) { (' + makeKit + ')(); (' + makeLayout + ')(); (' + makeActions + ')() } return 1 })()')
}
export async function open(browser, url, view, { wait, prefer = {} }) {
  const page = await browser.page()
  await page.send('Page.addScriptToEvaluateOnNewDocument', { source: '(' + init + ')()' })
  await page.prefer({ 'prefers-color-scheme': 'light', 'prefers-reduced-motion': 'no-preference', ...prefer })
  await page.size(view)
  await reload(page, url, wait)
  return page
}
export async function reload(page, url, wait) { await page.goto(url); await sleep(wait); await ready(page) }
export async function resize(page, view) { await page.size(view); await ready(page) }
export const take = async (page, view) => (await page.eval(A + '.kit.take()')).map((f) => ({ ...f, view }))

// ---------- pictures: measured and laid out in a blank helper page ----------
export async function helper(browser) {
  const lab = await browser.page()
  await lab.eval('(' + (() => {
    const picture = async (b64) => { const i = new Image(); i.src = 'data:image/png;base64,' + b64; await i.decode(); return i }
    const sheet = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d', { willReadFrequently: true })] }
    const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4 }, lum = (r, g, b) => 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b)
    // contrast of a text colour against every pixel behind its lines
    window.read = async (b64, items, dpr) => {
      const img = await picture(b64), [, g] = sheet(img.width, img.height)
      g.drawImage(img, 0, 0)
      return items.map((it) => {
        const all = [], sum = [0, 0, 0]
        for (const l of it.lines) {
          const x = Math.max(0, Math.round(l.x * dpr)), y = Math.max(0, Math.round(l.y * dpr)), w = Math.min(img.width - x, Math.round(l.w * dpr)), h = Math.min(img.height - y, Math.round(l.h * dpr))
          if (w < 2 || h < 2) continue
          const d = g.getImageData(x, y, w, h).data, step = Math.max(1, Math.floor(Math.sqrt(w * h / 900)))
          for (let j = 0; j < h; j += step) for (let i = 0; i < w; i += step) {
            const k = (j * w + i) * 4, a = it.fg[3], c = [0, 1, 2].map((n) => it.fg[n] * a + d[k + n] * (1 - a)), p = lum(...c), q = lum(d[k], d[k + 1], d[k + 2])
            all.push([(Math.max(p, q) + 0.05) / (Math.min(p, q) + 0.05), q]); for (const n of [0, 1, 2]) sum[n] += d[k + n]
          }
        }
        if (!all.length) return null
        const tones = all.map((a) => a[1]).sort((a, b) => a - b), at = (f) => tones[Math.floor((tones.length - 1) * f)] + 0.05
        all.sort((a, b) => a[0] - b[0])
        return { low: all[Math.floor(all.length * 0.1)][0], mid: all[Math.floor(all.length / 2)][0], even: at(0.95) / at(0.05) < 1.25, bg: sum.map((v) => v / all.length) }
      })
    }
    window.differ = async (a, b) => {
      const [p, q] = await Promise.all([picture(a), picture(b)]), w = Math.min(p.width, 720), h = Math.round(p.height * w / p.width), data = [p, q].map((i) => { const [, g] = sheet(w, h); g.drawImage(i, 0, 0, w, h); return g.getImageData(0, 0, w, h).data })
      let n = 0; for (let i = 0; i < data[0].length; i += 4) if (Math.abs(data[0][i] - data[1][i]) + Math.abs(data[0][i + 1] - data[1][i + 1]) + Math.abs(data[0][i + 2] - data[1][i + 2]) > 36) n++
      return n / (w * h)
    }
    // the whole page as readable columns, with every finding boxed and numbered
    window.compose = async (shots, height, scale, marks, columns, tall, most) => {
      const parts0 = await Promise.all(shots.map((s) => picture(s.b64))), img = { width: parts0[0].width, height: shots.length > 1 ? height : parts0[0].height }, [page, g] = sheet(img.width, img.height), ink = { FAIL: '#E5484D', WARN: '#D97706' }
      parts0.forEach((p, i) => g.drawImage(p, 0, Math.round(shots[i].y))); g.font = '700 12px system-ui, sans-serif'; g.textBaseline = 'middle'
      for (const m of marks) {
        const x = m.x * scale - 3, y = m.y * scale - 3, w = m.w * scale + 6, h = m.h * scale + 6, label = String(m.n), tw = g.measureText(label).width + 10
        g.strokeStyle = ink[m.level]; g.lineWidth = 2; g.beginPath(); g.roundRect(x, y, w, h, 4); g.stroke()
        const lx = Math.min(Math.max(0, x + w - tw / 2), img.width - tw), ly = Math.max(0, y - 9)
        g.fillStyle = ink[m.level]; g.beginPath(); g.roundRect(lx, ly, tw, 18, 9); g.fill(); g.fillStyle = '#fff'; g.fillText(label, lx + 5, ly + 9.5)
      }
      const out = [], gap = 24
      let parts = Math.max(1, Math.ceil(img.height / tall))
      if (parts > 1 && img.height - (parts - 1) * tall < tall * 0.3) tall = Math.ceil(img.height / --parts)   // no sliver at the end
      for (let s = 0; s < parts && out.length < most; s += columns) {
        const n = Math.min(columns, parts - s), high = Math.min(tall, img.height - s * tall), [c, o] = sheet(n * img.width + (n - 1) * gap, high)
        o.fillStyle = '#8A8F98'; o.fillRect(0, 0, c.width, c.height)
        for (let k = 0; k < n; k++) { const top = (s + k) * tall, part = Math.min(tall, img.height - top); o.drawImage(page, 0, top, img.width, part, k * (img.width + gap), 0, img.width, part) }
        out.push(c.toDataURL('image/png').split(',')[1])
      }
      return { out, cut: parts > most * columns }
    }
    return 1
  }) + ')()')
  return lab
}

// A scene that eases into place needs a moment after a jump; a still page needs none.
async function steady(page, lab) {
  if (!await page.eval('!!document.querySelector("canvas,video") || document.getAnimations().some((a) => a.playState === "running")')) return
  const { w, h, dpr } = page.view, y = await page.eval('scrollY'), small = () => page.image({ clip: { x: 0, y, width: w, height: h, scale: 0.3 / dpr } })
  let was = await small()
  for (let i = 0; i < 8; i++) { await sleep(170); const now = await small(); if (await lab.eval('differ(' + JSON.stringify(was) + ',' + JSON.stringify(now) + ')') < 0.004) return; was = now }
}

// Text over photos, video and canvases: hide the letters, photograph what is behind them, measure that.
export async function pixels(page, lab, media) {
  const { dpr } = page.view, stops = new Map(), flat = new Map(), busy = []
  for (const m of media) if (m.lines.length) (stops.get(m.y0) || stops.set(m.y0, []).get(m.y0)).push(m)
  let read = 0
  if (!stops.size) return read
  await page.eval(A + '.kit.style("__ui_ink", "*, *::before, *::after { pointer-events: auto !important } *:not(svg, svg *) { color: transparent !important; -webkit-text-fill-color: transparent !important; text-shadow: none !important; caret-color: transparent !important; transition: none !important }")')
  for (const [y, items] of [...stops].slice(0, 12)) {
    await page.eval('scrollTo({ top: ' + y + ', behavior: "instant" })'); await sleep(120); await steady(page, lab)
    const now = items.map((m) => ({ ref: m.ref, fg: m.fg, lines: m.lines.map((l) => ({ ...l, y: l.y - (m.pinned ? 0 : y) })) }))
    // a bar that slid in since then may be passing over the text
    const clear = await page.eval((list) => { const { kit: K } = window.__uiAudit; return list.map((m) => m.lines.map((l) => K.clear(K.refs[m.ref], l.x, l.y, l.w, l.h))) }, now)
    now.forEach((m, i) => { m.lines = m.lines.filter((_, j) => clear[i][j]) })
    const got = await lab.eval('read(' + JSON.stringify(await page.image()) + ',' + JSON.stringify(now) + ',' + dpr + ')')
    for (const [i, r] of got.entries()) {
      if (!r) continue
      read++
      const m = items[i], bad = r.mid < m.need - 0.15 ? 2 : r.low < m.need - 0.15 ? 1 : 0, level = bad - (m.shadow && !r.even ? 1 : 0)
      if (level < 1) continue
      if (!r.even) { busy.push({ m, r, bad, level }); continue }
      if (bad < 2) continue
      const key = m.fg.slice(0, 3).join() + '/' + r.bg.map((v) => Math.round(v / 6)).join() + '/' + m.need
      const seen = flat.get(key) || { m, r, all: [] }
      if (r.mid < seen.r.mid) Object.assign(seen, { m, r })
      seen.all.push(m); flat.set(key, seen)
    }
  }
  const hex = (c) => '#' + c.slice(0, 3).map((v) => Math.round(v).toString(16).padStart(2, '0')).join('').toUpperCase()
  // an even backdrop, such as an empty part of a 3D stage, is a plain colour: name the pair once
  for (const { m, r, all } of flat.values()) {
    const fix = await page.eval((f, b, n) => window.__uiAudit.kit.advice(f, b, n), m.fg.slice(0, 3), r.bg, m.need)
    await add(page, 'FAIL', 'contrast', hex(m.fg) + ' on ' + hex(r.bg) + ' (drawn behind the text) is ' + r.mid.toFixed(2) + ':1, needs ' + m.need + ':1 (' + m.size + 'px ' + m.weight + '): ' + quote(all.map((a) => a.txt.slice(0, 28)), 3), all.map((a) => a.ref), { key: 'flat' + hex(m.fg) + m.need, fix })
  }
  for (const { m, r, bad, level } of busy) await add(page, level === 2 ? 'FAIL' : 'WARN', 'contrast', 'Over the picture "' + m.txt + '" ' + (bad === 2 ? 'is ' + r.mid.toFixed(1) + ':1' : 'drops to ' + r.low.toFixed(1) + ':1 on part of its letters') + ', needs ' + m.need + ':1 (' + m.size + 'px)', m.ref,
    { fix: 'Put a ' + (m.fg[0] * 0.3 + m.fg[1] * 0.6 + m.fg[2] * 0.1 > 128 ? 'dark' : 'light') + ' gradient between the picture and the text, move the text to a calm part, or set it on a solid surface.' })
  // give the letters their colour back at once, or a transition would fade them in while we measure
  await page.eval('(() => { const K = ' + A + '.kit; K.style("__ui_still", "*, *::before, *::after { transition: none !important }"); K.style("__ui_ink"); document.body.offsetHeight; K.home() })()')
  await sleep(60)
  await page.eval(A + '.kit.style("__ui_still")')
  return read
}

// ---------- the main measurements ----------
export async function base(page, lab, mobile) {
  const opts = { mobile }
  const { media } = await page.eval(measure)
  const pixelChecked = await pixels(page, lab, media)
  const s = await page.eval(structure, opts), nameless = []
  for (const ref of s.unnamed.slice(0, 40)) {
    try {
      const { result } = await page.send('Runtime.evaluate', { expression: A + '.kit.refs[' + ref + ']' }), { nodes } = await page.send('Accessibility.getPartialAXTree', { objectId: result.objectId, fetchRelatives: false })
      if (!nodes[0]?.ignored && !nodes[0]?.name?.value) nameless.push(ref)
    } catch { nameless.push(ref) }
  }
  if (nameless.length) await add(page, 'FAIL', 'no-name', nameless.length + ' control(s) have no accessible name: ' + (await page.eval((r) => [...new Set(r.map((i) => '<' + window.__uiAudit.kit.refs[i].tagName.toLowerCase() + '>'))].join(', '), nameless)), nameless, { key: 'name', fix: 'Fields need a <label for>; icon buttons and links need an aria-label that says what they do.' })
  await page.eval(craft, opts)
  const { below } = await page.eval(reach, opts)
  if (below != null) {
    const at = () => page.eval(A + '.kit.refs[' + below + '].getBoundingClientRect().top'), was = await at()
    await page.mouse('mouseWheel', page.view.w / 2, page.view.h / 2, { deltaX: 0, deltaY: 400 }); await sleep(500)
    if (Math.abs(await at() - was) < 4) await add(page, 'FAIL', 'no-scroll', 'The page is taller than the screen but does not scroll, so the rest is out of reach', below, { key: 'page', fix: 'Remove overflow: hidden or height: 100vh from html and body, or give the content its own scroll area.' })
    await page.eval('scrollTo(0, 0)')
  }
  if (mobile) await page.eval(spacing)
  await fonts(page)
  return { ...s, stats: { ...s.stats, pixelChecked } }
}

// Which font really draws the letters: a web font without the alphabet of the page falls back silently.
export async function fonts(page) {
  const list = await page.eval('(' + (() => {
    const { kit: K, texts } = window.__uiAudit, seen = new Set(), out = []
    const web = new Set([...document.fonts].filter((f) => f.status === 'loaded').map((f) => f.family.replace(/["']/g, '')))
    const local = new Set(), scan = (rules) => { for (const r of rules) { if (r instanceof CSSFontFaceRule && /local\(/.test(r.style.getPropertyValue('src'))) local.add(r.style.getPropertyValue('font-family').replace(/["']/g, '')); if (r.cssRules) scan(r.cssRules) } }
    for (const s of document.styleSheets) { try { scan(s.cssRules) } catch {} }
    for (const el of texts) {
      const family = getComputedStyle(el).fontFamily.split(',')[0].replace(/["']/g, '').trim(), own = [...el.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join('').trim(), foreign = /[^\p{Script=Latin}\p{Script=Common}\p{Script=Inherited}]/u.test(own), key = family + foreign
      if (!web.has(family) || local.has(family) || own.replace(/[^\p{L}]/gu, '').length < 4 || seen.has(key) || !el.isConnected) continue
      seen.add(key); out.push({ ref: K.ref(el), family, txt: own.slice(0, 32) })
    }
    return out.slice(0, 8)
  }) + ')()')
  if (!list.length) return
  await page.send('DOM.getDocument', { depth: 0 })
  for (const t of list) {
    try {
      const { result } = await page.send('Runtime.evaluate', { expression: A + '.kit.refs[' + t.ref + ']' }), { nodeId } = await page.send('DOM.requestNode', { objectId: result.objectId })
      const { fonts: used } = await page.send('CSS.getPlatformFontsForNode', { nodeId }), all = used.reduce((s, f) => s + f.glyphCount, 0), own = used.filter((f) => f.isCustomFont).reduce((s, f) => s + f.glyphCount, 0), other = used.filter((f) => !f.isCustomFont).sort((a, b) => b.glyphCount - a.glyphCount)[0]
      if (all && own / all < 0.7) await add(page, 'WARN', 'font-fallback', '"' + t.family + '" lacks these letters: ' + Math.round((1 - own / all) * 100) + '% of "' + t.txt + '" is drawn in ' + (other?.familyName || 'a fallback font'), t.ref, { key: t.family, fix: 'Load a font file that covers this language, or choose a family that does.' })
    } catch {}
  }
}

// ---------- hover and disabled looks ----------
export async function hover(page) {
  await page.eval(A + '.kit.style("__ui_still", "*, *::before, *::after { transition-duration: 0s !important; transition-delay: 0s !important }"); ' + A + '.kit.home()')
  const dull = []
  for (const ref of await call(page, 'hoverTargets')) {
    await page.mouse('mouseMoved', 0, 0)
    const at = await call(page, 'point', ref)
    if (!at) continue
    await sleep(40)
    const before = await call(page, 'look', ref), was = await call(page, 'readable', ref)
    await page.mouse('mouseMoved', at.x, at.y); await sleep(120)
    const after = await call(page, 'look', ref), now = await call(page, 'readable', ref)
    if (before === after) dull.push(ref)
    const lost = now.find((n) => n.ratio < n.need - 0.05 && !was.some((w) => w.txt === n.txt && w.ratio < w.need - 0.05))
    if (lost) await add(page, 'FAIL', 'hover-contrast', 'On hover "' + lost.txt.slice(0, 28) + '" becomes ' + lost.fg + ' on ' + lost.bg + ', ' + lost.ratio.toFixed(2) + ':1, needs ' + lost.need + ':1', ref, { fix: 'Set text and background together in the :hover rule. ' + lost.fix })
  }
  await page.mouse('mouseMoved', 0, 0)
  if (dull.length) await add(page, 'WARN', 'no-hover', dull.length + ' kind(s) of button do not react to the pointer: ' + quote(await page.eval('(' + JSON.stringify(dull) + ').map((r) => ' + A + '.kit.snip(' + A + '.kit.refs[r], 24))')), dull, { key: 'dull', fix: 'Shift the fill, border or shadow slightly on :hover and press to scale(0.97) on :active.' })
  const same = await call(page, 'disabledLook')
  if (same.length) await add(page, 'WARN', 'disabled-look', same.length + ' disabled button(s) look like working ones', same, { key: 'disabled', fix: 'Style :disabled with a flat grey fill, muted text and cursor: not-allowed, and say nearby what is missing.' })
}

// ---------- keyboard ----------
export async function keyboard(page, most) {
  await page.eval(A + '.kit.style("__ui_still", "*, *::before, *::after { transition-duration: 0s !important; transition-delay: 0s !important }"); document.activeElement && document.activeElement.blur(); ' + A + '.kit.home()')
  const blind = [], ghosts = [], covered = [], seen = new Set(), count = await page.eval(A + '.kit.controls().length')
  let reached = 0
  for (let i = 0; i < most; i++) {
    await page.key('Tab', 'Tab', 9); await sleep(50)
    const p = await call(page, 'focusProbe')
    if (!p || p.none || seen.has(p.ref)) break
    seen.add(p.ref); reached++
    if (!p.shown) ghosts.push(p)
    else if (!p.marked) blind.push(p)
    if (p.shown && p.covered) covered.push(p)
  }
  if (blind.length) await add(page, 'FAIL', 'focus-visible', 'No visible focus on ' + quote(blind.map((p) => p.name)) + ' when reached with Tab', blind.map((p) => p.ref), { key: 'blind', fix: ':focus-visible { outline: 2px solid currentColor; outline-offset: 2px }.' })
  if (ghosts.length) await add(page, 'FAIL', 'hidden-focus', 'Tab stops on ' + ghosts.length + ' control(s) nobody can see: ' + quote(ghosts.map((p) => p.name)), ghosts.map((p) => p.ref), { key: 'ghosts', fix: 'Give the closed panel visibility: hidden, the inert attribute or display: none.' })
  if (covered.length) await add(page, 'WARN', 'focus-covered', covered[0].covered + ' covers ' + quote(covered.map((p) => p.name)) + ' while it has focus', covered.map((p) => p.ref), { key: 'covered', fix: 'scroll-padding-top (or -bottom) on html, equal to the bar height.' })
  if (count && !reached) await add(page, 'WARN', 'keyboard', 'Tab never reached a control', null, { key: 'none', fix: 'Remove tabindex="-1" and key handlers that swallow Tab.' })
  await page.eval(A + '.kit.style("__ui_still"); ' + A + '.kit.home()')
  return reached
}

// ---------- the same page at other widths ----------
export const WIDTHS = [[320, 640], [480, 800], [640, 900], [768, 1024], [900, 900], [1024, 768], [1200, 800], [1920, 1080]]
export async function sweep(browser, url, page, nav, { shots, wide, phone, wait }) {
  const found = [], lost = [], bars = []
  let names = []
  for (const [w, h] of [...WIDTHS, [844, 390]]) {
    await resize(page, { w, h, dpr: 1, mobile: false }); await sleep(180)
    await page.eval(A + '.kit.settle(500)')
    const r = await page.eval(quick)
    if (h === 390) { await page.eval(A + '.kit.take()'); if (r.bars > 0.45) bars.push(r); continue }
    found.push(...await take(page, String(w)))
    if (w === 768) await page.shot(join(shots, 'tablet.png'))
    const gone = nav.links.filter((l) => !r.nav.links.includes(l))
    if (w <= 1024 && nav.links.length >= 3 && gone.length >= Math.max(2, nav.links.length * 0.6) && !r.nav.menu) { lost.push(w); names = gone }
  }
  if (phone) { const gone = nav.links.filter((l) => !phone.links.includes(l)); if (nav.links.length >= 3 && gone.length >= Math.max(2, nav.links.length * 0.6) && !phone.menu) { lost.push(390); names = gone } }
  if (lost.length) for (const w of lost) found.push({ level: 'WARN', rule: 'nav-lost', key: 'nav', view: w === 390 ? 'mobile' : String(w), refs: [], where: null, msg: 'The navigation disappears and no menu button replaces it: ' + quote(names, 4), fix: 'Add a menu button with aria-expanded, or keep the links in a scrollable row or bottom bar.' })
  for (const b of bars) found.push({ level: 'WARN', rule: 'fixed-tall', key: 'bars', view: '844', refs: [], where: null, msg: 'On a phone held sideways, fixed bars take ' + Math.round(b.bars * 100) + '% of the height', fix: 'Let the header scroll away under max-height: 480px.' })
  const over = found.filter((f) => f.rule === 'overflow')
  if (over.length) {
    const [w, h] = WIDTHS.find(([x]) => String(x) === over[Math.floor(over.length / 2)].view), fresh = await open(browser, url, { w, h, dpr: 1, mobile: false }, { wait })
    await fresh.eval(A + '.sideways()')
    if (!(await take(fresh, 'x')).some((f) => f.rule === 'overflow')) for (const f of over) Object.assign(f, { level: 'WARN', key: 'resize', msg: 'After the window is resized the page scrolls sideways; opened at this width it fits', fix: 'Something is measured once in a script. Recalculate with ResizeObserver, or size it in CSS.' })
    await fresh.close()
  }
  await resize(page, wide)
  return found
}

// ---------- clicking through ----------
const DANGER = /delete|remove|erase|reset|log ?out|sign ?out|unsubscribe|deactivate|pay\b|purchase|place order|transfer|publish|deploy|удал|стереть|сброс|выйти|оплат|купить|перевести|опубликовать/i
async function guard(page) {
  // reads may go through; anything that could change data stops here
  page.blocked = 0
  const off = page.on((m) => {
    if (m.method !== 'Fetch.requestPaused') return
    const safe = /^(GET|HEAD|OPTIONS)$/.test(m.params.request.method)
    if (!safe) page.blocked++
    page.send(safe ? 'Fetch.continueRequest' : 'Fetch.failRequest', { requestId: m.params.requestId, ...(safe ? {} : { errorReason: 'BlockedByClient' }) }).catch(() => {})
  })
  await page.send('Fetch.enable', { patterns: [{ urlPattern: '*', requestStage: 'Request' }] })
  return async () => { off(); await page.send('Fetch.disable').catch(() => {}) }
}
const arm = async (page) => { await page.eval(A + '.clicking = true'); await call(page, 'arm') }
async function press(page, ref, wait = 220) {
  const at = await call(page, 'point', ref)
  if (!at) return null
  await page.mouse('mouseMoved', at.x, at.y); await sleep(50)
  await arm(page)
  const was = { errors: page.errors.length, requests: page.requests, dialogs: page.dialogs.length, opened: page.opened, navigated: page.navigated, blocked: page.blocked }
  await page.click(at.x, at.y); await sleep(wait)
  if (page.navigated > was.navigated) return { left: true, errors: [] }
  let o
  try { o = await call(page, 'outcome', ref) } catch { return { left: true, errors: [] } }
  const blocked = page.blocked > was.blocked
  const silent = page.requests === was.requests && page.dialogs.length === was.dialogs && page.opened === was.opened && !blocked && !o.url && !o.focus && !o.scrolled && !o.media && !o.full && !o.canvas && o.layer == null
  return { ...o, empty: o.lit && silent, errors: blocked ? [] : page.errors.slice(was.errors), dialog: page.dialogs[was.dialogs], answered: o.gone || o.changed || o.url || o.focus || o.scrolled || o.media || o.full || page.requests > was.requests || page.dialogs.length > was.dialogs || page.opened > was.opened || blocked }
}

export async function clicks(page, url, { wait, shots, tag, most, trusted, only }) {
  const release = await guard(page), dead = [], empty = [], errors = [], dialogs = [], groups = {}, tried = [], pictures = []
  let spared = 0
  try {
    const seen = (await call(page, 'clickables')).filter((c) => !only || only(c)), all = seen.filter((c) => trusted || !DANGER.test(c.name))
    spared = seen.length - all.length
    const plan = all.map((c, i) => ({ ...c, nth: all.slice(0, i).filter((o) => o.name === c.name).length })).slice(0, most)
    const again = async (from) => {
      await reload(page, url, wait)
      const fresh = await call(page, 'clickables')
      for (const c of plan.slice(from)) c.ref = fresh.filter((f) => f.name === c.name)[c.nth]?.ref ?? -1
    }
    for (const [i, c] of plan.entries()) {
      if (c.ref < 0 || await call(page, 'isSet', c.ref)) continue
      const home = page.navigated, r = await press(page, c.ref)
      if (!r) continue
      tried.push(c.name)
      ;(groups[c.group] ||= []).push({ c, ok: r.left || r.answered, unsure: r.canvas && r.wired })
      if (r.empty && !c.popup) empty.push(c)
      if (r.errors.length) errors.push({ c, e: r.errors[0] })
      if (r.dialog) dialogs.push({ c, d: r.dialog })
      if (r.left || r.url || page.navigated > home) { await again(i + 1); continue }
      if (r.layer == null) continue
      const l = await call(page, 'inspectLayer', r.layer, c.ref)
      if (!l) continue
      if (pictures.length < 3) { const f = tag + '-open-' + (pictures.length + 1) + '.png'; await page.shot(join(shots, f)); pictures.push(f + ': after pressing "' + c.name + '"') }
      if (!l.floats) continue
      if (l.modal && !l.inside) await add(page, 'WARN', 'popup-focus', 'Focus stays behind the dialog that "' + c.name + '" opens', r.layer, { key: 'in' + c.name, fix: 'Use <dialog>.showModal(), or move focus to the first control inside.' })
      await page.key('Escape', 'Escape', 27); await sleep(240)
      let state = await call(page, 'layerState', r.layer, c.ref)
      if (state.open && (l.modal || c.popup || await page.eval(A + '.kit.refs[' + r.layer + '].matches("[role=menu],[role=listbox],[popover]") || !!' + A + '.kit.refs[' + r.layer + '].querySelector("button,a[href],input,[role=menuitem],[role=option]")')))
        await add(page, 'WARN', 'popup-escape', 'Escape does not close what "' + c.name + '" opens', r.layer, { key: c.name, fix: 'Use <dialog> or the popover attribute, which close on Escape, or listen for the key and return focus to the button.' })
      else if (!state.open && (l.modal || l.inside) && !state.back) await add(page, 'WARN', 'popup-focus', 'Focus is lost when what "' + c.name + '" opened closes', c.ref, { key: 'out' + c.name, fix: 'Return focus to the button that opened it.' })
      if (state.open) { await press(page, c.ref, 160).catch(() => null); state = await call(page, 'layerState', r.layer, c.ref).catch(() => ({ open: true })) }
      if (state.open) await again(i + 1)
    }
    for (const g of Object.values(groups)) {
      // a quiet tab that is already open is fine when its neighbours answer
      const works = g.some((x) => x.ok)
      dead.push(...g.filter((x) => !x.ok && !x.unsure && !(works && x.c.chosen) && !x.c.limit).map((x) => x.c))   // "previous" has nothing to do on the first item
    }
    const alive = dead.filter((c) => c.ref >= 0)
    if (alive.length) await add(page, 'WARN', 'dead-control', alive.length + ' button(s) do nothing when clicked: ' + quote(alive.map((c) => c.name)), alive.map((c) => c.ref), { key: 'dead', fix: 'Wire them up, or remove them. If a feature is not there yet, disable the button and say why.' })
    if (empty.length) await add(page, 'WARN', 'empty-tab', quote(empty.map((c) => c.name)) + (empty.length > 1 ? ' light' : ' lights') + ' up when pressed, but the rest of the page stays the same', empty.map((c) => c.ref).filter((r) => r >= 0), { key: 'empty', fix: 'Show the section the tab names, or take the tab out until that section exists.' })
    for (const { c, e } of errors.slice(0, 4)) await add(page, 'FAIL', 'click-error', 'Clicking "' + c.name + '" throws: ' + String(e).slice(0, 120), c.ref >= 0 ? c.ref : null, { key: c.name, fix: 'Fix the handler; check the element or data it expects.' })
    if (dialogs.length) await add(page, 'WARN', 'native-dialog', '"' + dialogs[0].c.name + '" answers with the browser’s own ' + dialogs[0].d.type + '(): "' + dialogs[0].d.message.slice(0, 40) + '"', dialogs[0].c.ref >= 0 ? dialogs[0].c.ref : null, { key: 'native', fix: 'Show the message in the page: inline text, a toast or a <dialog>.' })
    // an empty form must say what is missing
    for (const f of tag === 'desktop' ? await call(page, 'forms') : []) {
      if (f.native) continue   // the browser points at the first empty required field
      const r = await press(page, f.send, 320)
      if (!r || r.left) { if (r) await again(plan.length); break }
      tried.push(f.name)
      if (!r.answered) await add(page, 'WARN', 'form-silent', 'Submitting the empty form with "' + f.name + '" gives no answer', [f.send], { key: f.name, fix: 'Name the missing field next to it, set aria-invalid and move focus there.' })
      else if (!r.alert && /thank|success|\bsent\b|subscribed|booked|reserved|confirmed|спасибо|успешн|отправлен|забронирован|подписан/i.test(r.text)) await add(page, 'WARN', 'form-accepts-empty', '"' + f.name + '" reports success although the form is empty', [f.send], { key: f.name, fix: 'Mark the fields required and validate before showing success.' })
    }
    await page.eval(A + '.clicking = false')
  } finally { await release() }
  return { tried, pictures, spared }
}

// ---------- less motion, dark theme ----------
export async function preferences(browser, lab, url, view, { wait, dark, shots }) {
  const page = await open(browser, url, view, { wait, prefer: { 'prefers-reduced-motion': 'reduce', ...(dark ? { 'prefers-color-scheme': 'dark' } : {}) } })
  const loops = await page.eval('(' + (() => { const K = window.__uiAudit.kit; return document.getAnimations().filter((a) => a.playState === 'running' && a.effect?.getTiming().iterations === Infinity && a.effect.target && K.visible(a.effect.target) && a.effect.target.getBoundingClientRect().width > 20 && a.effect.getKeyframes().some((k) => Object.keys(k).some((p) => /^(transform|translate|rotate|scale|left|top|right|bottom|inset.*|margin.*|backgroundPosition.*|offset(Distance|Path|Rotate)|strokeDashoffset)$/.test(p)))).map((a) => K.ref(a.effect.target)) }) + ')()')
  if (loops.length) await add(page, 'FAIL', 'reduced-motion', loops.length + ' animation(s) keep moving for people who asked for less motion', loops, { key: 'loops', fix: '@media (prefers-reduced-motion: reduce) { animation: none } on these elements, with their final state visible.' })
  else {
    const a = await page.image(); await sleep(700)
    const share = await lab.eval('differ(' + JSON.stringify(a) + ',' + JSON.stringify(await page.image()) + ')')
    if (share > 0.006) await add(page, 'WARN', 'reduced-motion', 'The first view keeps moving with reduced motion on (' + Math.max(1, Math.round(share * 100)) + '% of it changes)', null, { key: 'pixels', fix: 'Freeze the canvas, video or timer on a composed still when matchMedia("(prefers-reduced-motion: reduce)") matches.' })
  }
  const found = await take(page, 'reduced motion')
  if (dark) await page.shot(join(shots, 'dark.png'))
  await page.eval(measure)
  found.push(...(await take(page, 'dark')).filter((f) => dark && f.rule === 'contrast').map((f) => ({ ...f, rule: 'dark-contrast' })))
  const stuck = await page.eval('(async () => { const { stuck } = await ' + A + '.hidden({}); return stuck.map((e) => ' + A + '.kit.ref(e)) })()')
  if (stuck.length) await add(page, 'FAIL', 'hidden-content', stuck.length + ' block(s) never appear when motion is reduced', stuck, { key: 'calm', fix: 'Reset opacity and transform in the prefers-reduced-motion rule, not only the animation.' })
  found.push(...await take(page, 'reduced motion'))
  await page.close()
  return found
}

// ---------- the picture that goes with the list ----------
// Taken before anything is clicked, together with the place of every control, so later findings can be marked too.
const PLACES = '(' + (() => {
  const K = window.__uiAudit.kit
  return K.refs.map((e) => { if (!e.isConnected) return null; const r = K.clipTo(e.getBoundingClientRect(), K.clipBox(e)); return r.width > 3 && r.height > 3 && K.opacity(e) > 0.05 ? { x: r.left + scrollX, y: r.top + scrollY, w: r.width, h: r.height, top: r.top } : null })
}) + ')()'
export async function freeze(page, lab) {
  const { w, h, dpr, mobile } = page.view, scale = mobile ? 1 : 0.7
  const info = await page.eval('(' + (() => {
    const K = window.__uiAudit.kit, vw = K.vw(), vh = K.vh(), all = K.all(), area = (e) => { const r = e.getBoundingClientRect(); return r.width * r.height }
    K.home(); K.controls().forEach(K.ref)
    // an app shell scrolls inside: the screen has to grow until all of it shows
    const shell = K.docH() > vh + 10 ? null : all.filter((e) => /auto|scroll/.test(getComputedStyle(e).overflowY) && e.scrollHeight > e.clientHeight + 40 && e.clientWidth * e.clientHeight > vw * vh * 0.4).sort((a, b) => b.scrollHeight - a.scrollHeight)[0]
    // a stage that stays while the page scrolls past; a sticky sidebar is not one
    const staged = K.docH() > vh * 1.5 && all.some((e) => /fixed|sticky/.test(getComputedStyle(e).position) && area(e) > vw * vh * 0.5)
    return { extra: shell ? shell.scrollHeight - shell.clientHeight : 0, staged }
  }) + ')()')
  if (info.extra) { await resize(page, { w, h: h + Math.min(info.extra, 5000), dpr, mobile }); await sleep(250) }
  const height = Math.min(await page.eval(A + '.kit.docH()'), 14000), shots = []
  // a bottom bar belongs at the end of the page, not across the middle of the picture
  if (!info.staged) await page.eval('(' + (() => {
    const K = window.__uiAudit.kit, vh = K.vh(), end = K.docH()
    K.all().filter((e) => getComputedStyle(e).position === 'fixed' && K.visible(e)).forEach((e) => { const r = e.getBoundingClientRect(); if (r.bottom >= vh - 48 && r.top > vh * 0.5) { e.dataset.uiAuditBar = e.getAttribute('style') || ''; e.style.cssText += ';position:absolute!important;bottom:auto!important;top:' + (end - vh + r.top) + 'px!important' } })
  }) + ')()')
  let rects = await page.eval(PLACES)
  if (info.staged) {
    rects = rects.map(() => null)
    for (let y = 0; y < height && shots.length < 14; y += h) {
      await page.eval('scrollTo({ top: ' + y + ', behavior: "instant" })'); await sleep(200); await steady(page, lab)
      const at = await page.eval('scrollY'), now = await page.eval(PLACES)
      now.forEach((r, i) => { if (r && !rects[i] && r.top > -4 && r.top < h) rects[i] = r })
      shots.push({ b64: await page.image({ clip: { x: 0, y: at, width: w, height: h, scale: scale / dpr } }), y: at * scale })
      if (at + h >= height) break
    }
    await page.eval(A + '.kit.home()')
  } else shots.push({ b64: await page.image({ captureBeyondViewport: true, clip: { x: 0, y: 0, width: w, height, scale: scale / dpr } }), y: 0 })
  await page.eval('document.querySelectorAll("[data-ui-audit-bar]").forEach((e) => { e.setAttribute("style", e.dataset.uiAuditBar); delete e.dataset.uiAuditBar })')
  if (info.extra) await resize(page, { w, h, dpr, mobile })
  return { shots, rects, scale, height }
}
export async function sheets(lab, frozen, findings, view, dir) {
  const marks = findings.filter((f) => f.level !== 'INFO').flatMap((f) => (f.at[view] || []).slice(0, 8).map((r) => frozen.rects[r] && { ...frozen.rects[r], n: f.n, level: f.level }).filter(Boolean)).filter((m) => m.y < frozen.height)
  const { out } = await lab.eval('compose(' + JSON.stringify(frozen.shots) + ',' + Math.round(frozen.height * frozen.scale) + ',' + frozen.scale + ',' + JSON.stringify(marks) + ',' + (view === 'mobile' ? '4, 1500, 2' : '1, 1500, 4') + ')')
  return out.map((b64, i) => { const f = view + '-annotated' + (i ? '-' + (i + 1) : '') + '.png'; writeFileSync(join(dir, f), Buffer.from(b64, 'base64')); return f })
}
