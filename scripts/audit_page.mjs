#!/usr/bin/env node
// Measure a rendered page the way a picky designer and an accessibility reviewer would.
//
//   node scripts/audit_page.mjs http://localhost:5173/              -> shots/audit.md, audit.json, 4 screenshots
//   node scripts/audit_page.mjs examples/landing-page.html out/      -> a local file works too
//   node scripts/audit_page.mjs URL shots --baseline shots/audit.json -> before/after comparison
//   node scripts/audit_page.mjs URL --strict                         -> exit 1 on any FAIL
//
// Loads the page in an installed Chrome (headless, over the DevTools protocol) at desktop 1440x900
// and phone 390x844@2x, scrolls through it so reveals fire, then measures: contrast of every text
// run against what is really behind it, target sizes, keyboard focus, overflow, clipped and colliding
// text, the type scale, accent count, spacing grid, imagery, headings and names, template tells in
// layout and copy, motion hygiene, console errors, failed requests and layout shift.
// Writes desktop.png, mobile.png and *-annotated.png with every finding numbered on the page.
// Node 22+ and Chrome, Chromium or Edge. Nothing is downloaded.
import { spawn } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

const args = process.argv.slice(2)
const flag = (name) => args.includes(name)
const opt = (name, fallback) => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : fallback }
const positional = args.filter((a, i) => !a.startsWith('--') && !['--baseline', '--wait', '--only'].includes(args[i - 1]))
if (!positional[0] || flag('--help')) {
  console.log(readFileSync(new URL(import.meta.url)).toString().split('\n').slice(1, 16).map((l) => l.replace(/^\/\/ ?/, '')).join('\n'))
  process.exit(positional[0] ? 0 : 2)
}
let target = positional[0]
if (!/^[a-z]+:/i.test(target)) target = pathToFileURL(resolve(target)).href
const outDir = positional[1] || 'shots'
const settleMs = Number(opt('--wait', 1200))
const only = opt('--only', 'desktop,mobile').split(',')
mkdirSync(outDir, { recursive: true })

// ---------- Chrome over the DevTools protocol ----------
const candidates = [process.env.CHROME,
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/Applications/Chromium.app/Contents/MacOS/Chromium',
  '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
  '/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium', '/usr/bin/chromium-browser',
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe']
const chromePath = candidates.find((c) => c && existsSync(c))
if (!chromePath) { console.error('No Chrome, Chromium or Edge found. Set CHROME=/path/to/browser'); process.exit(2) }
if (typeof WebSocket === 'undefined') { console.error('Needs Node 22 or newer (global WebSocket).'); process.exit(2) }

const profile = mkdtempSync(join(tmpdir(), 'ui-audit-'))
const chrome = spawn(chromePath, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profile}`,
  '--no-first-run', '--no-default-browser-check', '--hide-scrollbars', '--mute-audio', 'about:blank'], { stdio: 'ignore' })
const cleanup = () => { try { chrome.kill('SIGKILL') } catch {} try { rmSync(profile, { recursive: true, force: true }) } catch {} }
process.on('exit', cleanup)
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

let wsUrl
for (let i = 0; i < 100 && !wsUrl; i++) {
  await sleep(100)
  const f = join(profile, 'DevToolsActivePort')
  if (existsSync(f)) { const [port, path] = readFileSync(f, 'utf8').trim().split('\n'); if (path) wsUrl = `ws://127.0.0.1:${port}${path}` }
}
if (!wsUrl) { console.error('Chrome did not start.'); process.exit(2) }
const ws = new WebSocket(wsUrl)
await new Promise((r, j) => { ws.onopen = r; ws.onerror = j })
let seq = 0
const pending = new Map()
const listeners = []
ws.onmessage = (m) => {
  const msg = JSON.parse(m.data)
  if (msg.id && pending.has(msg.id)) { const { res, rej } = pending.get(msg.id); pending.delete(msg.id); msg.error ? rej(new Error(msg.error.message)) : res(msg.result) }
  else listeners.forEach((fn) => fn(msg))
}
const send = (method, params = {}, sessionId) => new Promise((res, rej) => {
  const id = ++seq; pending.set(id, { res, rej }); ws.send(JSON.stringify({ id, method, params, sessionId }))
})
const waitFor = (method, sessionId, ms = 20000) => new Promise((res) => {
  const t = setTimeout(() => { listeners.splice(listeners.indexOf(fn), 1); res(null) }, ms)
  const fn = (m) => { if (m.method === method && m.sessionId === sessionId) { clearTimeout(t); listeners.splice(listeners.indexOf(fn), 1); res(m.params) } }
  listeners.push(fn)
})

// ---------- Recorded before any page script runs ----------
const INIT = `(() => {
  const r = window.__uiAudit = { cls: 0, lcp: 0, motion: 0, rmQuery: false };
  try { new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) r.cls += e.value }).observe({ type: 'layout-shift', buffered: true }) } catch {}
  try { new PerformanceObserver((l) => { const e = l.getEntries().at(-1); if (e) r.lcp = e.startTime }).observe({ type: 'largest-contentful-paint', buffered: true }) } catch {}
  addEventListener('animationstart', () => r.motion++, true); addEventListener('transitionrun', () => r.motion++, true);
  const mm = window.matchMedia; window.matchMedia = function (q) { if (/reduced-motion/.test(q)) r.rmQuery = true; return mm.call(this, q) };
})()`

// ---------- The measurements, run inside the page ----------
async function pageAudit(opts) {
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
  const vw = innerWidth, vh = innerHeight
  const findings = []
  const marks = []
  const add = (level, cat, rule, msg, el, extra = {}) => {
    let n = null
    if (el && el.getBoundingClientRect) {
      const r = el.getBoundingClientRect()
      if (r.width && r.height) { n = marks.length + 1; marks.push({ n, level, x: r.left + scrollX, y: r.top + scrollY, w: r.width, h: r.height }) }
    }
    findings.push({ level, cat, rule, msg, where: el ? sel(el) : null, mark: n, ...extra })
  }
  const sel = (el) => {
    const parts = []
    for (let e = el, i = 0; e && e.nodeType === 1 && i < 3; e = e.parentElement, i++) {
      let s = e.tagName.toLowerCase()
      if (e.id) { parts.unshift(s + '#' + e.id); break }
      const cls = [...e.classList].filter((c) => !/^(is-|has-|js-)/.test(c)).slice(0, 2)
      if (cls.length) s += '.' + cls.join('.')
      parts.unshift(s)
    }
    return parts.join(' > ')
  }
  const snippet = (el) => (el.textContent || el.getAttribute('aria-label') || '').trim().replace(/\s+/g, ' ').slice(0, 48)

  // colours: let the browser parse anything (oklch, color-mix, named) through a canvas
  const cx = Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d', { willReadFrequently: true })
  const cache = new Map()
  const rgba = (str) => {
    if (cache.has(str)) return cache.get(str)
    cx.clearRect(0, 0, 1, 1); cx.fillStyle = '#000'; cx.fillStyle = str; cx.fillRect(0, 0, 1, 1)
    const d = cx.getImageData(0, 0, 1, 1).data
    const v = [d[0], d[1], d[2], d[3] / 255]; cache.set(str, v); return v
  }
  const over = (top, bottom) => { const a = top[3]; return [0, 1, 2].map((i) => top[i] * a + bottom[i] * (1 - a)).concat(1) }
  const lum = (c) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4 }; return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]) }
  const contrast = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05) }
  const chroma = (c) => (Math.max(c[0], c[1], c[2]) - Math.min(c[0], c[1], c[2])) / 255
  const hue = (c) => {
    const [r, g, b] = c.map((v) => v / 255), mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn
    if (!d) return 0
    const h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4
    return (h * 60 + 360) % 360
  }
  const gradientStops = (img) => (img.match(/(?:rgba?|hsla?|oklch|oklab|lab|lch|color)\([^()]*(?:\([^()]*\)[^()]*)*\)|#[0-9a-f]{3,8}\b/gi) || []).map(rgba)

  const opacityOf = (el) => { let o = 1; for (let e = el; e && e.nodeType === 1; e = e.parentElement) o *= parseFloat(getComputedStyle(e).opacity); return o }
  const visible = (el) => {
    if (el.checkVisibility && !el.checkVisibility({ contentVisibilityAuto: true, visibilityProperty: true })) return false
    const cs = getComputedStyle(el)
    if (cs.visibility !== 'visible' || cs.display === 'none') return false
    const r = el.getBoundingClientRect()
    return r.width > 1 && r.height > 1 && opacityOf(el) > 0.1
  }
  const pageBg = (() => {
    const b = rgba(getComputedStyle(document.body).backgroundColor), h = rgba(getComputedStyle(document.documentElement).backgroundColor)
    return b[3] > 0 ? over(b, h[3] > 0 ? over(h, [255, 255, 255, 1]) : [255, 255, 255, 1]) : h[3] > 0 ? over(h, [255, 255, 255, 1]) : [255, 255, 255, 1]
  })()

  // what is painted under a point: walk the paint stack below the text element, pseudo-element
  // overlays and every gradient layer included; gradients give several candidate backgrounds
  const COLOR_RE = /(?:rgba?|hsla?|oklch|oklab|lab|lch|color)\([^()]*(?:\([^()]*\)[^()]*)*\)|#[0-9a-f]{3,8}\b/gi
  // a linear gradient is sampled exactly at the text; other gradients give every stop as a candidate
  const sampleLinear = (layer, box, x, y) => {
    const m = layer.match(/^\s*linear-gradient\((.*)\)\s*$/s)
    if (!m) return null
    let body = m[1], angle = 180
    const head = body.match(/^\s*(-?[\d.]+deg|to [a-z ]+)\s*,/)
    if (head) {
      body = body.slice(head[0].length)
      const h = head[1]
      if (h.endsWith('deg')) angle = parseFloat(h)
      else angle = { 'to top': 0, 'to right': 90, 'to bottom': 180, 'to left': 270, 'to top right': 45, 'to right top': 45, 'to bottom right': 135, 'to right bottom': 135, 'to bottom left': 225, 'to left bottom': 225, 'to top left': 315, 'to left top': 315 }[h.trim()] ?? 180
    }
    const stops = []
    let rest = body
    for (const c of body.match(COLOR_RE) || []) {
      const i = rest.indexOf(c); const after = rest.slice(i + c.length); const pos = after.match(/^\s*(-?[\d.]+)%/)
      stops.push({ c: rgba(c), p: pos ? parseFloat(pos[1]) / 100 : null }); rest = after
    }
    if (stops.length < 2) return null
    stops[0].p ??= 0; stops[stops.length - 1].p ??= 1
    for (let i = 1; i < stops.length - 1; i++) if (stops[i].p === null) { let j = i; while (stops[j].p === null) j++; for (let k = i; k < j; k++) stops[k].p = stops[i - 1].p + (stops[j].p - stops[i - 1].p) * (k - i + 1) / (j - i + 1) }
    const a = angle * Math.PI / 180, L = Math.abs(box.width * Math.sin(a)) + Math.abs(box.height * Math.cos(a))
    const t = ((x - (box.left + box.width / 2)) * Math.sin(a) - (y - (box.top + box.height / 2)) * Math.cos(a)) / L + 0.5
    if (t <= stops[0].p) return [stops[0].c]
    for (let i = 1; i < stops.length; i++) if (t <= stops[i].p) {
      const u = (t - stops[i - 1].p) / Math.max(1e-6, stops[i].p - stops[i - 1].p), A = stops[i - 1].c, B = stops[i].c
      return [[0, 1, 2, 3].map((k) => A[k] + (B[k] - A[k]) * u)]
    }
    return [stops[stops.length - 1].c]
  }
  const gradLayers = (img, box, x, y) => img.split(/,(?=\s*(?:repeating-)?(?:linear|radial|conic)-gradient)/).filter((l) => l.includes('gradient'))
    .map((l) => (box && sampleLinear(l, box, x, y)) || gradientStops(l)).filter((g) => g.length)
  const covering = (e, which) => {
    const ps = getComputedStyle(e, which)
    if (ps.content === 'none' || ps.content === 'normal' || !/absolute|fixed/.test(ps.position)) return null
    const r = e.getBoundingClientRect()
    if (parseFloat(ps.width) < r.width * 0.5 || parseFloat(ps.height) < r.height * 0.5) return null
    return ps
  }
  const backdrop = (el, x, y) => {
    const stack = document.elementsFromPoint(x, y)
    let i = stack.indexOf(el)
    if (i < 0) i = 0
    const layers = []   // top to bottom; each is a list of candidate colours
    const paint = (cs, box) => {
      if (cs.backgroundImage !== 'none') {
        if (/url\(/.test(cs.backgroundImage)) return 'media'
        for (const g of gradLayers(cs.backgroundImage, box, x, y)) { layers.push(g); if (g.every((c) => c[3] >= 0.99)) return 'opaque' }
      }
      const c = rgba(cs.backgroundColor)
      if (c[3] > 0) { layers.push([c]); if (c[3] >= 0.99) return 'opaque' }
      return null
    }
    for (const e of stack.slice(i)) {
      if (/^(IMG|VIDEO|CANVAS|IFRAME|PICTURE)$/.test(e.tagName) || (e.tagName === 'svg' && e !== el && e.getBoundingClientRect().width > 80)) return { media: true }
      for (const which of ['::after', '::before']) {
        const ps = covering(e, which)
        if (ps && parseInt(ps.zIndex) !== -1) { const r = paint(ps); if (r === 'media') return { media: true }; if (r) return { layers } }
      }
      const r = paint(getComputedStyle(e), e.getBoundingClientRect())
      if (r === 'media') return { media: true }
      if (r) return { layers }
      for (const which of ['::before', '::after']) {
        const ps = covering(e, which)
        if (ps && parseInt(ps.zIndex) === -1) { const r = paint(ps); if (r === 'media') return { media: true }; if (r) return { layers } }
      }
    }
    return { layers }
  }
  const resolveBg = (b) => {
    let cands = [pageBg]
    for (const layer of b.layers.slice().reverse()) {
      cands = layer.flatMap((c) => cands.map((x) => over(c, x)))
      if (cands.length > 24) cands = cands.filter((_, k) => k % Math.ceil(cands.length / 24) === 0)
    }
    return cands
  }
  // the part of a box that is not clipped away by scrolling or overflow-hidden ancestors
  const clipBox = (el) => {
    let b = { left: -1e9, top: -1e9, right: 1e9, bottom: 1e9 }
    for (let e = el; e && e !== document.documentElement; e = e.parentElement) {
      const cs = getComputedStyle(e)
      if (cs.overflowX !== 'visible' || cs.overflowY !== 'visible') {
        const r = e.getBoundingClientRect()
        b = { left: Math.max(b.left, r.left), top: Math.max(b.top, r.top), right: Math.min(b.right, r.right), bottom: Math.min(b.bottom, r.bottom) }
      }
    }
    return b
  }
  const clipTo = (q, b) => { const left = Math.max(q.left, b.left), right = Math.min(q.right, b.right), top = Math.max(q.top, b.top), bottom = Math.min(q.bottom, b.bottom); return { left, right, top, bottom, width: right - left, height: bottom - top } }
  const pinned = (el) => { for (let e = el; e && e !== document.body; e = e.parentElement) if (/fixed|sticky/.test(getComputedStyle(e).position)) return true; return false }
  const settle = async () => {
    const running = document.getAnimations().filter((a) => a.playState === 'running' && Number.isFinite(a.effect?.getComputedTiming().endTime))
    await Promise.race([Promise.all(running.map((a) => a.finished.catch(() => {}))), sleep(1500)])
  }

  // ---------- scroll through so reveals fire, measuring as we go ----------
  document.documentElement.style.scrollBehavior = 'auto'
  // elementsFromPoint skips pointer-events:none layers such as a fixed 3D canvas; count them while measuring
  const pe = document.createElement('style'); pe.textContent = '*, *::before, *::after { pointer-events: auto !important }'; document.head.append(pe)
  const textEls = new Set()
  const done = new WeakSet()
  const stats = { chars: 0, sizes: {}, families: {}, weights: {}, upper: 0, mono: 0, contrastChecked: 0, overMedia: 0, colours: [], textRects: [] }
  const docH = () => Math.max(document.documentElement.scrollHeight, document.body.scrollHeight)
  const steps = Math.min(30, Math.ceil(docH() / vh))
  for (let s = 0; s < steps; s++) {
    scrollTo(0, s * vh)
    await sleep(s === 0 ? 50 : 250)
    await settle()
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
    const viewTexts = []
    for (let t = walker.nextNode(); t; t = walker.nextNode()) {
      const txt = t.textContent.trim()
      if (!txt) continue
      const el = t.parentElement
      if (!el || /^(SCRIPT|STYLE|NOSCRIPT|TEMPLATE|OPTION)$/.test(el.tagName) || el.closest('svg')) continue
      const range = document.createRange(); range.selectNodeContents(t)
      const r = range.getBoundingClientRect()
      if (r.width < 2 || r.height < 2 || r.bottom < 0 || r.top > vh || r.right < 0 || r.left > vw) continue
      if (!visible(el)) continue
      const cs = getComputedStyle(el)
      if (cs.clip === 'rect(0px, 0px, 0px, 0px)' || cs.clipPath === 'inset(50%)') continue
      const decorative = !!el.closest('[aria-hidden="true"]')
      // text that runs past the card or panel it sits on
      if (!decorative && !done.has(t)) {
        let card = el
        for (; card && card !== document.body; card = card.parentElement) {
          const c = getComputedStyle(card)
          if (rgba(c.backgroundColor)[3] > 0.05 || c.backgroundImage !== 'none' || parseFloat(c.borderTopWidth) > 0 || c.boxShadow !== 'none') break
        }
        if (card && card !== document.body && card !== el) {
          const cb = card.getBoundingClientRect(), clip = clipBox(el), lines = [...range.getClientRects()].map((q) => clipTo(q, clip)).filter((q) => q.width > 1 && q.height > 1)
          const out = lines.some((q) => q.right > cb.right + 2 || q.left < cb.left - 2 || q.bottom > cb.bottom + 4)
          if (out && cb.width < vw - 4) add('WARN', 'Robustness', 'text-spill', `"${txt.slice(0, 32)}" runs outside its card (${sel(card)})`, el)
        }
      }
      if (!decorative && !pinned(el)) viewTexts.push({ el, r, t, lines: [...range.getClientRects()].map((q) => clipTo(q, clipBox(el))).filter((q) => q.width > 1 && q.height > 1) })
      if (done.has(t)) continue
      done.add(t); textEls.add(el)
      const size = parseFloat(cs.fontSize), weight = parseInt(cs.fontWeight) || 400, n = txt.length
      const family = cs.fontFamily.split(',')[0].replace(/["']/g, '').trim()
      stats.chars += n
      stats.sizes[Math.round(size)] = (stats.sizes[Math.round(size)] || 0) + n
      stats.families[family] = (stats.families[family] || 0) + n
      stats.weights[weight] = (stats.weights[weight] || 0) + n
      if ((cs.textTransform === 'uppercase' || (txt.length > 3 && txt === txt.toUpperCase() && /[A-Z]{3}/.test(txt))) && n < 40) {
        stats.upper++
        if (/mono|courier|menlo|consolas/i.test(cs.fontFamily)) stats.mono++
      }
      const fg = rgba(cs.color)
      if (fg[3] > 0.05 && chroma(fg) > 0.25) stats.colours.push({ h: hue(fg), w: n * size })
      // contrast against what is really behind the middle of the text
      const px = Math.min(Math.max(r.left + r.width / 2, 0), vw - 1), py = Math.min(Math.max(r.top + r.height / 2, 0), vh - 1)
      const b = backdrop(el, px, py)
      if (b.media) { stats.overMedia++; continue }
      if (decorative) continue
      if (el.closest('[disabled],[aria-disabled="true"]') || (el.matches('input,textarea') && !t.textContent)) continue
      const op = opacityOf(el)
      const ratios = resolveBg(b).map((bg) => contrast(over([fg[0], fg[1], fg[2], fg[3] * op], bg), bg)).sort((x, y) => x - y)
      const worst = ratios[0], typical = ratios[Math.floor(ratios.length / 2)]
      stats.contrastChecked++
      const large = size >= 24 || (size >= 18.66 && weight >= 700)
      const need = large ? 3 : 4.5
      if (typical < need) add(typical < need - 1.2 ? 'FAIL' : 'WARN', 'Accessibility', 'contrast',
        `Text "${txt.slice(0, 32)}" is ${typical.toFixed(2)}:1, needs ${need}:1 (${Math.round(size)}px ${weight})`, el, { ratio: +typical.toFixed(2) })
      else if (worst < need) add('WARN', 'Accessibility', 'contrast',
        `Text "${txt.slice(0, 32)}" drops to ${worst.toFixed(2)}:1 over the lightest part of its gradient, needs ${need}:1`, el, { ratio: +worst.toFixed(2) })
    }
    // text runs painted on top of each other
    for (let i = 0; i < viewTexts.length; i++) for (let j = i + 1; j < viewTexts.length; j++) {
      const a = viewTexts[i], c = viewTexts[j]
      if (a.el === c.el || a.el.contains(c.el) || c.el.contains(a.el)) continue
      const hit = a.lines.some((p) => c.lines.some((q) => {
        const w = Math.min(p.right, q.right) - Math.max(p.left, q.left), h = Math.min(p.bottom, q.bottom) - Math.max(p.top, q.top)
        return w > 4 && h > 4 && w * h > 0.25 * Math.min(p.width * p.height, q.width * q.height)
      }))
      if (hit) {
        const key = 'ov' + sel(a.el) + sel(c.el)
        if (!done.has(a.el) || !findings.some((f) => f.key === key))
          add('WARN', 'Robustness', 'text-collision', `"${a.t.textContent.trim().slice(0, 24)}" overlaps "${c.t.textContent.trim().slice(0, 24)}"`, a.el, { key })
      }
    }
  }
  pe.remove()
  scrollTo(0, 0)
  await sleep(300)

  const all = [...document.body.querySelectorAll('*')].filter((e) => !e.closest('svg') || e.tagName === 'svg')

  // ---------- layout robustness ----------
  const sw = document.scrollingElement.scrollWidth
  if (sw > vw + 1) {
    const culprits = all.filter((e) => { const r = e.getBoundingClientRect(); return r.right > vw + 1 && r.width > 0 && getComputedStyle(e).position !== 'fixed' })
      .filter((e) => { for (let p = e.parentElement; p && p !== document.body; p = p.parentElement) { const o = getComputedStyle(p).overflowX; if (o !== 'visible') return false } return true })
      .sort((a, b) => a.getBoundingClientRect().width - b.getBoundingClientRect().width).slice(0, 3)
    add('FAIL', 'Robustness', 'overflow', `Page scrolls sideways: content is ${sw}px wide in a ${vw}px viewport`, culprits[0])
    culprits.slice(1).forEach((c) => add('FAIL', 'Robustness', 'overflow', `Sticks out past the right edge (${Math.round(c.getBoundingClientRect().right)}px)`, c))
  }
  for (const el of textEls) {
    const cs = getComputedStyle(el)
    if (!/hidden|clip/.test(cs.overflowX + cs.overflowY) || cs.textOverflow === 'ellipsis' || cs.webkitLineClamp !== 'none') continue
    if (el.scrollWidth > el.clientWidth + 2 || el.scrollHeight > el.clientHeight + 3)
      add('WARN', 'Robustness', 'clipped-text', `Text is cut off: "${snippet(el)}"`, el)
  }

  // ---------- interaction ----------
  const focusables = all.filter((e) => e.matches('a[href],button,input:not([type=hidden]),select,textarea,summary,[role=button],[role=link],[role=tab],[role=switch],[tabindex]:not([tabindex="-1"])') && visible(e))
  for (const el of focusables) {
    const name = (el.getAttribute('aria-label') || el.getAttribute('aria-labelledby') && document.getElementById(el.getAttribute('aria-labelledby'))?.textContent ||
      el.textContent || el.getAttribute('title') || el.querySelector('img[alt]')?.alt || el.value || el.placeholder || '').trim()
    const labelled = el.matches('input,select,textarea') ? (el.labels?.length || el.getAttribute('aria-label') || el.getAttribute('aria-labelledby') || el.title) : name
    if (!labelled && !(el.matches('input[type=submit],input[type=button]') && el.value)) add('FAIL', 'Accessibility', 'no-name', `${el.tagName.toLowerCase()} has no accessible name`, el)
    if (opts.mobile) {
      const r = el.getBoundingClientRect()
      const inline = el.tagName === 'A' && getComputedStyle(el).display === 'inline' && (el.parentElement?.textContent.trim().length || 0) > snippet(el).length + 10
      const boxed = el.matches('input[type=checkbox],input[type=radio]') && (el.closest('label') || (el.id && document.querySelector(`label[for="${el.id}"]`)))
      if (!inline && !boxed) {
        const m = Math.min(r.width, r.height)
        if (m < 24) add('FAIL', 'Accessibility', 'target-size', `Tap target ${Math.round(r.width)}×${Math.round(r.height)}px, needs at least 24 (44 recommended): "${snippet(el)}"`, el)
        else if (m < 40) add('WARN', 'Accessibility', 'target-size', `Tap target ${Math.round(r.width)}×${Math.round(r.height)}px, 44 recommended: "${snippet(el)}"`, el)
      }
    }
  }

  // ---------- type ----------
  const sizes = Object.entries(stats.sizes).map(([s, n]) => [+s, n]).sort((a, b) => b[1] - a[1])
  const body = sizes[0]?.[0] || 16
  const usedSizes = sizes.filter(([, n]) => n / stats.chars > 0.004).map(([s]) => s).sort((a, b) => a - b)
  const top = [...textEls].filter((e) => e.getBoundingClientRect().top < vh * 1.1 + scrollY).map((e) => parseFloat(getComputedStyle(e).fontSize))
  const biggest = Math.max(...top, body)
  const families = Object.entries(stats.families).filter(([, n]) => n / stats.chars > 0.01)
  const weights = Object.keys(stats.weights).filter((w) => stats.weights[w] / stats.chars > 0.01)
  if (families.length > 3) add('WARN', 'Type', 'families', `${families.length} font families in use (${families.map((f) => f[0]).join(', ')}); two is plenty`)
  if (usedSizes.length > 11) add('WARN', 'Type', 'scale', `${usedSizes.length} different text sizes (${usedSizes.join(', ')}px); use a scale of 5–7 steps`)
  if (biggest / body < 2) add('WARN', 'Type', 'hierarchy', `Largest text in the first view is ${Math.round(biggest)}px, only ${(biggest / body).toFixed(1)}× the ${body}px body; a lead needs about 3× or more`)
  if (weights.length > 5) add('WARN', 'Type', 'weights', `${weights.length} font weights in use (${weights.join(', ')}); two or three read calmer`)
  if (opts.mobile && body < 15) add('WARN', 'Type', 'body-size', `Most text is ${body}px on a phone; 15–17px reads comfortably`)
  for (const el of textEls) {
    if (!el.matches('p,li,dd,blockquote')) continue
    const cs = getComputedStyle(el), fs = parseFloat(cs.fontSize), lh = parseFloat(cs.lineHeight) || fs * 1.2
    const lines = Math.round(el.getBoundingClientRect().height / lh), n = el.textContent.trim().length
    if (n < 60) continue
    if (fs < 12) add('WARN', 'Type', 'tiny-text', `${fs}px paragraph text is hard to read`, el)
    if (lines >= 2 && n / lines > 95) add('WARN', 'Type', 'measure', `About ${Math.round(n / lines)} characters per line; 45–75 reads best`, el)
    if (lines >= 2 && lh / fs < 1.3) add('WARN', 'Type', 'leading', `Line height ${(lh / fs).toFixed(2)} on running text; use 1.4–1.6`, el)
  }
  for (const [f] of families) {
    const faces = [...document.fonts].filter((ff) => ff.family.replace(/["']/g, '') === f)
    if (faces.length && faces.every((ff) => ff.status !== 'loaded')) add('WARN', 'Type', 'font-not-loaded', `"${f}" is declared but never loaded, so a fallback font is showing`)
  }
  if (stats.upper >= 8) add('WARN', 'Distinct', 'tell-uppercase-labels', `${stats.upper} short uppercase labels${stats.mono >= 4 ? ' (many in monospace)' : ''}: a common template tell; use sentence case for most`)
  if (families.length === 1 && /^(Inter|Roboto|Arial|Helvetica|system-ui|-apple-system|Segoe UI)$/i.test(families[0][0]))
    add('INFO', 'Distinct', 'default-font', `Only ${families[0][0]} is used; fine, but a display face for headlines would add character`)

  // ---------- colour ----------
  for (const el of all) {
    const r = el.getBoundingClientRect()
    if (r.width * r.height < 400 || !visible(el)) continue
    const cs = getComputedStyle(el), area = Math.min(r.width, vw) * Math.min(r.height, vh)
    const bg = rgba(cs.backgroundColor)
    if (bg[3] > 0.3 && chroma(bg) > 0.25) stats.colours.push({ h: hue(bg), w: area })
    if (cs.backgroundImage.includes('gradient')) {
      const stops = gradientStops(cs.backgroundImage).filter((s) => s[3] > 0.3 && chroma(s) > 0.25)
      stops.forEach((s) => stats.colours.push({ h: hue(s), w: area / stops.length }))
      const hs = stops.map(hue)
      const violetBlue = hs.some((h) => h >= 255 && h <= 300) && hs.some((h) => (h >= 200 && h < 255) || h > 300)
      if (violetBlue && area > vw * vh * 0.2) add('WARN', 'Distinct', 'tell-gradient', 'Large blue-to-purple gradient: the most recognisable generated-site background', el)
      if (/text/.test(cs.backgroundClip || cs.webkitBackgroundClip || '')) add('WARN', 'Distinct', 'tell-gradient-text', `Gradient-filled text: "${snippet(el)}"`, el)
    }
  }
  const totalW = stats.colours.reduce((s, c) => s + c.w, 0)
  const bins = {}
  for (const c of stats.colours) { const b = Math.round(c.h / 30) % 12; bins[b] = (bins[b] || 0) + c.w }
  const hues = Object.entries(bins).filter(([, w]) => w / totalW > 0.06).length
  if (hues > 3) add('WARN', 'Colour', 'accents', `${hues} saturated hue families compete; keep one accent (Pastel and Color Pop directions may use tints, not more accents)`)

  // ---------- space ----------
  let onGrid = 0, spacing = 0
  for (const el of all) {
    if (!visible(el)) continue
    const cs = getComputedStyle(el)
    for (const p of ['paddingTop', 'paddingLeft', 'marginTop', 'marginBottom', 'rowGap', 'columnGap']) {
      const v = parseFloat(cs[p]); if (!v || v < 3) continue
      spacing++; if (Math.abs(v / 4 - Math.round(v / 4)) * 4 < 0.6 || Math.abs(v / 2 - Math.round(v / 2)) * 2 < 0.3 && v < 12) onGrid++
    }
  }
  if (spacing > 30 && onGrid / spacing < 0.6) add('INFO', 'Space', 'grid', `${Math.round(100 * onGrid / spacing)}% of spacing values sit on a 4px grid; a tighter scale makes rhythm visible`)

  // ---------- imagery ----------
  let media = 0
  for (const el of all) {
    if (!/^(IMG|VIDEO|CANVAS|PICTURE|svg)$/.test(el.tagName) || !visible(el)) continue
    const r = el.getBoundingClientRect()
    if (r.top < vh && r.bottom > 0) media += Math.max(0, Math.min(r.right, vw) - Math.max(r.left, 0)) * Math.max(0, Math.min(r.bottom, vh) - Math.max(r.top, 0))
    if (el.tagName === 'IMG') {
      if (!el.hasAttribute('alt')) add('FAIL', 'Accessibility', 'img-alt', 'Image has no alt attribute (use alt="" if decorative)', el)
      if (el.complete && !el.naturalWidth) add('FAIL', 'Robustness', 'img-broken', `Image failed to load: ${el.currentSrc || el.src}`, el)
      else if (el.naturalWidth && !/\.svg/.test(el.currentSrc) && r.width * devicePixelRatio > el.naturalWidth * 1.3)
        add('WARN', 'Imagery', 'img-soft', `Image shown at ${Math.round(r.width * devicePixelRatio)}px from a ${el.naturalWidth}px file, it will look soft`, el)
    }
  }
  const mediaShare = media / (vw * vh)
  if (mediaShare < 0.08) add('INFO', 'Imagery', 'no-imagery', `First view is ${Math.round(mediaShare * 100)}% imagery; a photo, 3D or device mockup usually lifts it (CSS-drawn visuals do not count here)`)

  // ---------- structure and content ----------
  const h1 = document.querySelectorAll('h1')
  if (h1.length !== 1) add('WARN', 'Accessibility', 'h1', `${h1.length} h1 elements; use exactly one`)
  let last = 0
  for (const h of document.querySelectorAll('h1,h2,h3,h4,h5,h6')) {
    const l = +h.tagName[1]
    if (last && l > last + 1 && visible(h)) { add('WARN', 'Accessibility', 'heading-skip', `h${last} is followed by h${l}`, h); break }
    last = l
  }
  if (!document.documentElement.lang) add('WARN', 'Accessibility', 'lang', '<html> has no lang attribute')
  if (!document.querySelector('main,[role=main]')) add('WARN', 'Accessibility', 'landmark', 'No <main> landmark')

  const text = document.body.innerText
  if (/lorem ipsum|dolor sit amet/i.test(text)) add('FAIL', 'Detail', 'lorem', 'Lorem ipsum left in the page')
  const fakes = text.match(/\b(John Doe|Jane Doe|Acme( Inc| Corp)?|Foo Bar|example@example\.com|123 Main St)\b/gi)
  if (fakes) add('WARN', 'Detail', 'fake-content', `Placeholder names: ${[...new Set(fakes)].slice(0, 4).join(', ')}`)
  const hype = text.match(/\b(revolutioni[sz]e|seamless(ly)?|supercharge|unleash|elevate your|empower(s|ing)?|cutting[- ]edge|game[- ]changer|next[- ]level|effortless(ly)?|unlock the power)\b/gi)
  if (hype && hype.length >= 2) add('WARN', 'Distinct', 'tell-copy', `Generic marketing words: ${[...new Set(hype.map((h) => h.toLowerCase()))].slice(0, 5).join(', ')}`)
  const ctas = [...document.querySelectorAll('a,button')].filter((e) => /^(get started|learn more|sign up now|try (it )?for free)$/i.test(snippet(e)))
  if (ctas.length >= 3) add('WARN', 'Detail', 'tell-cta', `${ctas.length} buttons say "${snippet(ctas[0])}"; say what each one does`, ctas[0])
  const emojiRe = /\p{Emoji_Presentation}|\p{Extended_Pictographic}\uFE0F/u
  for (const e of document.querySelectorAll('button,a,h1,h2,h3,[role=button]')) {
    if (visible(e) && emojiRe.test(e.textContent)) { add('WARN', 'Distinct', 'tell-emoji', `Emoji used as an icon: "${snippet(e)}"`, e); break }
  }
  const dead = document.querySelectorAll('a[href="#"],a[href=""],a[href^="javascript:"]').length
  if (dead >= 3) add('INFO', 'Detail', 'dead-links', `${dead} links go nowhere (href="#")`)

  // three or four identical icon + heading + paragraph cards in one row
  for (const p of all) {
    const kids = [...p.children].filter(visible)
    if (kids.length < 3 || kids.length > 4) continue
    const sig = (k) => k.tagName + '|' + [...k.classList].sort().join('.') + '|' + [...k.children].map((c) => c.tagName).join(',')
    if (new Set(kids.map(sig)).size !== 1) continue
    const rs = kids.map((k) => k.getBoundingClientRect())
    const sameRow = rs.every((r) => Math.abs(r.top - rs[0].top) < 4 && Math.abs(r.width - rs[0].width) < rs[0].width * 0.05 && Math.abs(r.height - rs[0].height) < rs[0].height * 0.15)
    const feature = kids.every((k) => k.querySelector('svg,img,i,[class*=icon]') && k.querySelector('h2,h3,h4,strong,b') && k.querySelector('p'))
    if (sameRow && feature && rs[0].width > 160) { add('WARN', 'Distinct', 'tell-card-row', `${kids.length} identical icon-heading-text cards in a row: vary size, colour or content`, p); break }
  }

  // ---------- motion ----------
  const anims = document.getAnimations()
  const loops = anims.filter((a) => a.effect?.getTiming().iterations === Infinity && a.effect.target && a.effect.target.getBoundingClientRect().width > 40 && visible(a.effect.target))
  if (loops.length) add('WARN', 'Motion', 'loop', `${loops.length} animation(s) loop forever; motion should settle once`, loops[0].effect.target)
  let rmRule = false
  const scan = (rules) => { for (const r of rules) { if (r.conditionText && /prefers-reduced-motion/.test(r.conditionText)) rmRule = true; if (r.cssRules) scan(r.cssRules) } }
  for (const s of document.styleSheets) { try { scan(s.cssRules) } catch {} }
  const rec = window.__uiAudit || {}
  if ((rec.motion > 0 || anims.length) && !rmRule && !rec.rmQuery) add('WARN', 'Motion', 'reduced-motion', 'The page animates but never checks prefers-reduced-motion')
  const slow = all.filter((e) => { const d = getComputedStyle(e).transitionDuration.split(',').map(parseFloat); return e.matches('a,button,[role=button]') && Math.max(...d) > 0.8 }).slice(0, 1)
  if (slow.length) add('WARN', 'Motion', 'slow-feedback', 'Hover or press feedback slower than 800ms feels laggy', slow[0])

  if (rec.cls > 0.1) add(rec.cls > 0.25 ? 'FAIL' : 'WARN', 'Robustness', 'layout-shift', `Layout shifts while loading (CLS ${rec.cls.toFixed(2)}); reserve space for images and fonts`)

  return {
    findings, marks,
    stats: { bodyPx: body, sizes: usedSizes, families: families.map((f) => f[0]), weights, biggestPx: Math.round(biggest), hues, mediaShare: +mediaShare.toFixed(2),
      contrastChecked: stats.contrastChecked, textOverMedia: stats.overMedia, focusables: focusables.length, lcpMs: Math.round(rec.lcp || 0), cls: +(rec.cls || 0).toFixed(3), docHeight: docH() },
  }
}

// keyboard: press Tab and see whether each stop is visibly marked
const FOCUS_PROBE = `(() => {
  const el = document.activeElement
  if (!el || el === document.body) return { none: true }
  const pick = (e) => { const s = getComputedStyle(e); return [s.outlineStyle, s.outlineWidth, s.outlineColor, s.boxShadow, s.backgroundColor, s.borderColor, s.color, s.textDecorationLine, s.transform].join('|') }
  const chain = [el, el.parentElement, el.parentElement?.parentElement].filter(Boolean)
  const on = chain.map(pick)
  const r = el.getBoundingClientRect()
  el.blur()
  const off = chain.map(pick)
  const parts = []; for (let e = el, i = 0; e && i < 3; e = e.parentElement, i++) parts.unshift(e.tagName.toLowerCase() + (e.classList[0] ? '.' + e.classList[0] : ''))
  return { visible: on.some((v, i) => v !== off[i]), where: parts.join(' > '), text: (el.textContent || el.getAttribute('aria-label') || '').trim().slice(0, 40), x: r.left + scrollX, y: r.top + scrollY, w: r.width, h: r.height }
})()`

const ANNOTATE = (marks) => `(() => {
  const root = document.createElement('div'); root.id = '__ui_audit_marks'
  root.style.cssText = 'position:absolute;left:0;top:0;width:0;height:0;z-index:2147483647;pointer-events:none'
  for (const m of ${JSON.stringify(marks)}) {
    const c = m.level === 'FAIL' ? '#E5484D' : m.level === 'WARN' ? '#F59E0B' : '#3B82F6'
    const b = document.createElement('div')
    b.style.cssText = 'position:absolute;box-sizing:border-box;border:2px solid ' + c + ';border-radius:4px;left:' + (m.x - 2) + 'px;top:' + (m.y - 2) + 'px;width:' + (m.w + 4) + 'px;height:' + (m.h + 4) + 'px'
    const t = document.createElement('span'); t.textContent = m.n
    t.style.cssText = 'position:absolute;right:-2px;top:-20px;font:700 12px/18px system-ui,sans-serif;color:#fff;background:' + c + ';padding:0 6px;border-radius:9px'
    b.append(t); root.append(b)
  }
  document.body.append(root)
  document.querySelectorAll('*').forEach((e) => { if (getComputedStyle(e).position === 'fixed' && e.id !== '__ui_audit_marks') e.dataset.uiAuditFixed = '1' })
})()`

async function run(view) {
  const { targetId } = await send('Target.createTarget', { url: 'about:blank' })
  const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true })
  const errors = [], failed = []
  listeners.push((m) => {
    if (m.sessionId !== sessionId) return
    if (m.method === 'Runtime.exceptionThrown') errors.push(m.params.exceptionDetails.exception?.description?.split('\n')[0] || m.params.exceptionDetails.text)
    if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') errors.push(m.params.args.map((a) => a.value ?? a.description ?? '').join(' ').slice(0, 160))
    if (m.method === 'Network.loadingFailed' && !m.params.canceled) failed.push(`${m.params.errorText} (${m.params.type})`)
    if (m.method === 'Network.responseReceived' && m.params.response.status >= 400) failed.push(`${m.params.response.status} ${m.params.response.url.slice(0, 120)}`)
  })
  await Promise.all(['Page.enable', 'Runtime.enable', 'Network.enable'].map((m) => send(m, {}, sessionId)))
  await send('Page.addScriptToEvaluateOnNewDocument', { source: INIT }, sessionId)
  await send('Emulation.setDeviceMetricsOverride', { width: view.w, height: view.h, deviceScaleFactor: view.dpr, mobile: view.mobile }, sessionId)
  if (view.mobile) await send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 }, sessionId)
  const loaded = waitFor('Page.loadEventFired', sessionId, 30000)
  await send('Page.navigate', { url: target }, sessionId)
  await loaded
  await send('Runtime.evaluate', { expression: 'document.fonts.ready.then(() => 1)', awaitPromise: true }, sessionId)
  await sleep(settleMs)

  const shot = async (file, extra = {}) => {
    const { data } = await send('Page.captureScreenshot', { format: 'png', ...extra }, sessionId)
    writeFileSync(join(outDir, file), Buffer.from(data, 'base64'))
  }
  await shot(`${view.name}.png`)

  const evalRes = await send('Runtime.evaluate', { expression: `(${pageAudit.toString()})(${JSON.stringify({ mobile: view.mobile })})`, awaitPromise: true, returnByValue: true }, sessionId)
  if (evalRes.exceptionDetails) throw new Error('Audit script failed: ' + (evalRes.exceptionDetails.exception?.description || evalRes.exceptionDetails.text))
  const result = evalRes.result.value

  // keyboard pass
  await send('Runtime.evaluate', { expression: 'document.activeElement && document.activeElement.blur(); scrollTo(0,0)' }, sessionId)
  const stops = Math.min(14, result.stats.focusables)
  let invisible = 0, reached = 0
  for (let i = 0; i < stops; i++) {
    for (const type of ['keyDown', 'keyUp']) await send('Input.dispatchKeyEvent', { type, key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9 }, sessionId)
    await sleep(120)
    const p = (await send('Runtime.evaluate', { expression: FOCUS_PROBE, returnByValue: true }, sessionId)).result.value
    if (!p || p.none) break
    reached++
    if (!p.visible) {
      invisible++
      if (invisible <= 3) {
        const n = result.marks.length + 1
        result.marks.push({ n, level: 'FAIL', x: p.x, y: p.y, w: p.w, h: p.h })
        result.findings.push({ level: 'FAIL', cat: 'States', rule: 'focus-visible', msg: `No visible focus on "${p.text || p.where}" when reached with Tab`, where: p.where, mark: n })
      }
    }
  }
  if (invisible > 3) result.findings.push({ level: 'FAIL', cat: 'States', rule: 'focus-visible', msg: `${invisible - 3} more Tab stops show no focus`, where: null, mark: null })
  if (result.stats.focusables && !reached) result.findings.push({ level: 'WARN', cat: 'States', rule: 'keyboard', msg: 'Tab never reached a control', where: null, mark: null })
  result.stats.tabStopsChecked = reached

  const uniq = (a) => [...new Set(a)]
  uniq(errors).slice(0, 5).forEach((e) => result.findings.push({ level: 'FAIL', cat: 'Robustness', rule: 'console-error', msg: `Console error: ${e}`, where: null, mark: null }))
  uniq(failed).filter((f) => !/favicon/.test(f)).slice(0, 5).forEach((f) => result.findings.push({ level: 'FAIL', cat: 'Robustness', rule: 'request-failed', msg: `Request failed: ${f}`, where: null, mark: null }))

  // annotated full page
  await send('Runtime.evaluate', { expression: ANNOTATE(result.marks) }, sessionId)
  const h = Math.min(result.stats.docHeight, 16000)
  const scale = view.mobile ? 0.5 : h > 8000 ? 0.6 : 1
  await shot(`${view.name}-annotated.png`, { captureBeyondViewport: true, clip: { x: 0, y: 0, width: view.w, height: h, scale } })
  await send('Target.closeTarget', { targetId })
  return result
}

const VIEWS = [
  { name: 'desktop', w: 1440, h: 900, dpr: 1, mobile: false },
  { name: 'mobile', w: 390, h: 844, dpr: 2, mobile: true },
].filter((v) => only.includes(v.name))

const report = { url: target, date: new Date().toISOString(), views: {} }
for (const v of VIEWS) report.views[v.name] = await run(v)
ws.close()

// ---------- scoring and report ----------
const CATS = ['Accessibility', 'Type', 'Colour', 'Space', 'Imagery', 'Detail', 'States', 'Motion', 'Distinct', 'Robustness']
const all = Object.entries(report.views).flatMap(([view, r]) => r.findings.map((f) => ({ ...f, view })))
const key = (f) => `${f.rule}|${f.where || f.msg}`
const merged = []
for (const f of all) {
  const m = merged.find((x) => key(x) === key(f))
  if (m) { if (!m.views.includes(f.view)) m.views.push(f.view); if (f.mark) m.marks[f.view] = f.mark }
  else merged.push({ ...f, views: [f.view], marks: f.mark ? { [f.view]: f.mark } : {} })
}
const order = { FAIL: 0, WARN: 1, INFO: 2 }
merged.sort((a, b) => order[a.level] - order[b.level] || CATS.indexOf(a.cat) - CATS.indexOf(b.cat))
const scores = Object.fromEntries(CATS.map((c) => {
  const fs = merged.filter((f) => f.cat === c)
  const fails = fs.filter((f) => f.level === 'FAIL').length, warns = fs.filter((f) => f.level === 'WARN').length
  return [c, Math.max(1, 5 - Math.min(3, fails) - Math.min(2, Math.ceil(warns / 2)))]
}))
const counts = { FAIL: merged.filter((f) => f.level === 'FAIL').length, WARN: merged.filter((f) => f.level === 'WARN').length, INFO: merged.filter((f) => f.level === 'INFO').length }
report.findings = merged
report.scores = scores
report.counts = counts

let baseline = null
const basePath = opt('--baseline')
if (basePath && existsSync(basePath)) baseline = JSON.parse(readFileSync(basePath, 'utf8'))

const L = []
L.push(`# Rendered audit`, '', `${target}  `, `${counts.FAIL} fail · ${counts.WARN} warn · ${counts.INFO} info`, '')
L.push('| Measured | ' + CATS.join(' | ') + ' |', '| :-- |' + CATS.map(() => ' :-: |').join(''))
L.push('| Score | ' + CATS.map((c) => scores[c]).join(' | ') + ' |')
if (baseline?.scores) L.push('| Before | ' + CATS.map((c) => { const d = scores[c] - (baseline.scores[c] ?? scores[c]); return `${baseline.scores[c] ?? '–'}${d ? ` (${d > 0 ? '+' : ''}${d})` : ''}` }).join(' | ') + ' |')
L.push('', 'These are floors from measurements. Focus, hierarchy and distinctness still need eyes on the screenshots.', '')
for (const lvl of ['FAIL', 'WARN', 'INFO']) {
  const fs = merged.filter((f) => f.level === lvl)
  if (!fs.length) continue
  L.push(`## ${lvl}`, '')
  for (const f of fs) L.push(`- **${f.cat} · ${f.rule}** ${Object.keys(f.marks).length ? '[' + Object.entries(f.marks).map(([v, n]) => `${v} #${n}`).join(', ') + ']' : `(${f.views.join(', ')})`} ${f.msg}${f.where ? `  \n  \`${f.where}\`` : ''}`)
  L.push('')
}
if (baseline?.findings) {
  const before = new Set(baseline.findings.map(key)), now = new Set(merged.map(key))
  const fixed = baseline.findings.filter((f) => !now.has(key(f))), added = merged.filter((f) => !before.has(key(f)))
  L.push('## Since baseline', '', `${fixed.length} resolved, ${added.length} new.`, '')
  fixed.slice(0, 12).forEach((f) => L.push(`- resolved: ${f.rule} · ${f.msg}`))
  added.slice(0, 12).forEach((f) => L.push(`- new: ${f.rule} · ${f.msg}`))
  L.push('')
}
const st = (v) => report.views[v]?.stats
L.push('## Measurements', '')
for (const v of Object.keys(report.views)) {
  const s = st(v)
  L.push(`- **${v}:** body ${s.bodyPx}px, lead ${s.biggestPx}px, sizes ${s.sizes.join('/')}, families ${s.families.join(', ')}, weights ${s.weights.join('/')}, ${s.hues} accent hue(s), first view ${Math.round(s.mediaShare * 100)}% imagery, ${s.contrastChecked} text runs checked (${s.textOverMedia} over media, check by eye), ${s.tabStopsChecked} tab stops, CLS ${s.cls}, LCP ${s.lcpMs}ms`)
}
L.push('', `Screenshots: ${Object.keys(report.views).flatMap((v) => [`${v}.png`, `${v}-annotated.png`]).join(', ')} in ${outDir}/`)
const md = L.join('\n') + '\n'
writeFileSync(join(outDir, 'audit.md'), md)
writeFileSync(join(outDir, 'audit.json'), JSON.stringify(report, null, 2))
console.log(md)
cleanup()
process.exit(flag('--strict') && counts.FAIL ? 1 : 0)
