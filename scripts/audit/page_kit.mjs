// Helpers that run inside the page. Every function here is turned into text and evaluated there,
// so nothing may refer to a variable outside its own body.

// Recorded before any page script runs.
export function init() {
  const A = window.__uiAudit = { cls: 0, lcp: 0, motion: 0, rmQuery: false, darkQuery: false, listens: new WeakSet(), clicking: false, dropped: 0, view: { w: innerWidth, h: innerHeight } }
  try { new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) A.cls += e.value }).observe({ type: 'layout-shift', buffered: true }) } catch {}
  try { new PerformanceObserver((l) => { const e = l.getEntries().at(-1); if (e) A.lcp = e.startTime }).observe({ type: 'largest-contentful-paint', buffered: true }) } catch {}
  addEventListener('animationstart', () => A.motion++, true)
  addEventListener('transitionrun', () => A.motion++, true)
  const mm = window.matchMedia
  A.media = (q) => mm.call(window, q).matches
  window.matchMedia = function (q) { if (/reduced-motion/.test(q)) A.rmQuery = true; if (/color-scheme/.test(q)) A.darkQuery = true; return mm.call(window, q) }
  const add = EventTarget.prototype.addEventListener
  EventTarget.prototype.addEventListener = function (type, ...rest) {
    if (/^(click|pointerdown|pointerup|mousedown|mouseup|touchstart|touchend)$/.test(type) && this instanceof Element) A.listens.add(this)
    if (type === 'hashchange') A.routes = true   // links to #name are handled by a script, not by ids
    return add.call(this, type, ...rest)
  }
  // while the audit clicks through controls, nothing may leave the page over a socket or a beacon
  const send = WebSocket.prototype.send
  WebSocket.prototype.send = function (...a) { if (A.clicking) { A.dropped++; return } return send.apply(this, a) }
}

export function makeKit() {
  const A = window.__uiAudit
  const K = A.kit = { refs: [], findings: [] }
  const ids = new Map()

  // ---------- geometry and names ----------
  K.sleep = (ms) => new Promise((r) => setTimeout(r, ms))
  K.vw = () => document.documentElement.clientWidth || innerWidth
  K.vh = () => Math.round(A.view.h * K.vw() / A.view.w)
  const scrolls = new Map([...document.querySelectorAll('*')].filter((e) => e.scrollTop || e.scrollLeft).map((e) => [e, [e.scrollLeft, e.scrollTop]]))
  K.home = () => {
    for (const e of document.querySelectorAll('body *')) { const [x, y] = scrolls.get(e) || [0, 0]; if (e.scrollTop !== y || e.scrollLeft !== x) e.scrollTo({ left: x, top: y, behavior: 'instant' }) }
    scrollTo({ left: 0, top: 0, behavior: 'instant' })
  }
  K.docH = () => Math.max(document.documentElement.scrollHeight, document.body.scrollHeight)
  K.ref = (el) => { if (!ids.has(el)) { ids.set(el, K.refs.length); K.refs.push(el) } return ids.get(el) }
  K.sel = (el) => {
    const parts = []
    for (let e = el, i = 0; e && e.nodeType === 1 && i < 3; e = e.parentElement, i++) {
      let s = e.tagName.toLowerCase()
      if (e.id) { parts.unshift(s + '#' + e.id); break }
      const cls = [...e.classList].filter((c) => !/^(is-|has-|js-)|[:[\]/]/.test(c)).slice(0, 2)
      if (cls.length) s += '.' + cls.join('.')
      parts.unshift(s)
    }
    return parts.join(' > ')
  }
  K.name = (el) => (el.getAttribute('aria-label') || (el.getAttribute('aria-labelledby') || '').split(/\s+/).map((id) => id && document.getElementById(id)?.textContent).filter(Boolean).join(' ') ||
    el.innerText || el.textContent || el.getAttribute('title') || [...el.querySelectorAll('img[alt],[aria-label]')].map((c) => c.getAttribute('aria-label') || c.alt).find(Boolean) || el.querySelector('svg title')?.textContent || el.value || el.placeholder || '').trim().replace(/\s+/g, ' ')
  K.snip = (el, n = 40) => { const s = K.name(el); return s.length > n ? s.slice(0, n - 1) + '…' : s }
  K.add = (level, rule, msg, els = [], extra = {}) => {
    els = [els].flat().filter(Boolean)
    K.findings.push({ level, rule, msg, where: els[0] ? K.sel(els[0]) : null, refs: els.slice(0, 8).map(K.ref), count: els.length, ...extra })
  }
  K.take = () => K.findings.splice(0)

  // ---------- colour: the browser parses anything (oklch, color-mix, names) through a canvas ----------
  const cx = Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d', { willReadFrequently: true })
  const cache = new Map()
  K.rgba = (str) => {
    if (cache.has(str)) return cache.get(str)
    cx.clearRect(0, 0, 1, 1); cx.fillStyle = '#000'; cx.fillStyle = str; cx.fillRect(0, 0, 1, 1)
    const d = cx.getImageData(0, 0, 1, 1).data, v = [d[0], d[1], d[2], d[3] / 255]
    cache.set(str, v); return v
  }
  K.over = (top, bottom) => { const a = top[3]; return [0, 1, 2].map((i) => top[i] * a + bottom[i] * (1 - a)).concat(1) }
  K.lum = (c) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4 }; return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]) }
  K.contrast = (a, b) => { const x = K.lum(a), y = K.lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05) }
  K.chroma = (c) => (Math.max(c[0], c[1], c[2]) - Math.min(c[0], c[1], c[2])) / 255
  K.hue = (c) => {
    const [r, g, b] = c.map((v) => v / 255), mx = Math.max(r, g, b), d = mx - Math.min(r, g, b)
    if (!d) return 0
    return ((mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4) * 60 + 360) % 360
  }
  K.hex = (c) => '#' + c.slice(0, 3).map((v) => Math.round(v).toString(16).padStart(2, '0')).join('').toUpperCase()
  // The smallest change that reaches the wanted ratio and keeps light text light: first the text, then what is under it.
  K.advice = (fg, bg, need, what = 'text') => {
    const light = K.lum(fg) >= K.lum(bg)
    const walk = (from, to, ok) => { for (let t = 0.02; t <= 1.001; t += 0.02) { const c = [0, 1, 2].map((i) => Math.round(from[i] + (to[i] - from[i]) * Math.min(1, t))); if (ok(c)) return c } return null }
    const text = walk(fg, light ? [255, 255, 255] : [0, 0, 0], (c) => K.contrast(c, bg) >= need + 0.08)
    if (text) return 'Use ' + K.hex(text) + ' for the ' + what + ' on ' + K.hex(bg) + '.'
    const under = walk(bg, light ? [0, 0, 0] : [255, 255, 255], (c) => K.contrast(fg, c) >= need + 0.08)
    return under ? 'Keep the ' + what + ' and ' + (light ? 'darken' : 'lighten') + ' what is behind it to ' + K.hex(under) + '.' : 'Swap to ' + (light ? 'dark ' : 'light ') + what + ': no shade in between reaches ' + need + ':1 on ' + K.hex(bg) + '.'
  }
  const COLOR = /(?:rgba?|hsla?|oklch|oklab|lab|lch|color)\([^()]*(?:\([^()]*\)[^()]*)*\)|#[0-9a-f]{3,8}\b/gi
  K.stops = (img) => (img.match(COLOR) || []).map(K.rgba)

  // ---------- visibility ----------
  K.opacity = (el) => { let o = 1; for (let e = el; e && e.nodeType === 1; e = e.parentElement) o *= parseFloat(getComputedStyle(e).opacity); return o }
  K.visible = (el) => {
    if (el.checkVisibility && !el.checkVisibility({ contentVisibilityAuto: true, visibilityProperty: true })) return false
    const cs = getComputedStyle(el)
    if (cs.visibility !== 'visible' || cs.display === 'none') return false
    const r = el.getBoundingClientRect()
    return r.width > 1 && r.height > 1 && K.opacity(el) > 0.1
  }
  // not meant to be read: hidden from assistive tech, inert, or a picture made of markup
  K.decorative = (el) => !!el.closest('[aria-hidden="true"],[inert],[role="img"],[role="presentation"]')
  K.off = (el) => !!el.closest('[disabled],[aria-disabled="true"],[inert]') || !!el.closest('label')?.control?.disabled
  // rotated, scaled or 3D elements have no straight edges to compare, and overlap on purpose
  K.tilted = (e) => { for (let p = e; p && p !== document.body; p = p.parentElement) { const m = getComputedStyle(p).transform; if (m.startsWith('matrix3d') || parseFloat(getComputedStyle(p).rotate)) return true; const v = m.match(/^matrix\(([^)]+)\)/)?.[1].split(',').map(Number); if (v && (Math.abs(v[1]) > 0.01 || Math.abs(v[2]) > 0.01 || Math.abs(v[0] - 1) > 0.02)) return true } return false }
  K.pinned = (el) => { for (let e = el; e && e !== document.body; e = e.parentElement) if (/fixed|sticky/.test(getComputedStyle(e).position)) return e; return null }
  // the part of a box that scrolling or overflow-hidden ancestors leave visible
  K.clipBox = (el) => {
    const b = { left: -1e9, top: -1e9, right: 1e9, bottom: 1e9 }
    for (let e = el; e && e !== document.body && e !== document.documentElement; e = e.parentElement) {
      const cs = getComputedStyle(e)
      if (cs.overflowX !== 'visible' || cs.overflowY !== 'visible') {
        const r = e.getBoundingClientRect()
        b.left = Math.max(b.left, r.left); b.top = Math.max(b.top, r.top); b.right = Math.min(b.right, r.right); b.bottom = Math.min(b.bottom, r.bottom)
      }
      if (cs.position === 'fixed') break
    }
    return b
  }
  K.clipTo = (q, b) => { const left = Math.max(q.left, b.left), right = Math.min(q.right, b.right), top = Math.max(q.top, b.top), bottom = Math.min(q.bottom, b.bottom); return { left, right, top, bottom, width: right - left, height: bottom - top } }
  // what a finger can hit: the box itself plus a ::before or ::after placed over it to make it bigger
  K.hitBox = (el) => {
    const r = el.getBoundingClientRect(), own = getComputedStyle(el), b = { left: r.left, top: r.top, right: r.right, bottom: r.bottom }, label = el.matches('input,select,textarea') && el.closest('label')?.getBoundingClientRect()
    if (label) { b.left = Math.min(b.left, label.left); b.top = Math.min(b.top, label.top); b.right = Math.max(b.right, label.right); b.bottom = Math.max(b.bottom, label.bottom) }
    if (own.position !== 'static' && own.overflowX === 'visible' && own.overflowY === 'visible') for (const p of ['::before', '::after']) {
      const cs = getComputedStyle(el, p), n = (...keys) => keys.reduce((s, k) => s + (parseFloat(cs[k]) || 0), 0)
      if (/^(none|normal)$/.test(cs.content) || cs.position !== 'absolute' || cs.display === 'none' || cs.pointerEvents === 'none') continue
      const inside = cs.boxSizing === 'border-box', left = r.left + el.clientLeft + n('left', 'marginLeft'), top = r.top + el.clientTop + n('top', 'marginTop')
      const q = K.clipTo({ left, top, right: left + n('width') + (inside ? 0 : n('paddingLeft', 'paddingRight', 'borderLeftWidth', 'borderRightWidth')), bottom: top + n('height') + (inside ? 0 : n('paddingTop', 'paddingBottom', 'borderTopWidth', 'borderBottomWidth')) }, K.clipBox(el.parentElement))
      if (q.width > 0 && q.height > 0) { b.left = Math.min(b.left, q.left); b.top = Math.min(b.top, q.top); b.right = Math.max(b.right, q.right); b.bottom = Math.max(b.bottom, q.bottom) }
    }
    return { ...b, width: b.right - b.left, height: b.bottom - b.top }
  }
  K.scrollsX = (el) => { for (let e = el; e && e !== document.body && e !== document.documentElement; e = e.parentElement) if (/auto|scroll/.test(getComputedStyle(e).overflowX) && e.scrollWidth > e.clientWidth + 2) return e; return null }

  // the panel an element scrolls in, if it has one of its own
  K.scrollsY = (el) => { for (let e = el.parentElement; e && e !== document.body && e !== document.documentElement; e = e.parentElement) if (/auto|scroll/.test(getComputedStyle(e).overflowY) && e.scrollHeight > e.clientHeight + 2) return e; return null }

  // ---------- text ----------
  K.eachText = (fn, root = document.body) => {
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
    for (let t = w.nextNode(); t; t = w.nextNode()) {
      const txt = t.textContent.trim(), el = t.parentElement
      if (txt && el && !/^(SCRIPT|STYLE|NOSCRIPT|TEMPLATE|OPTION|TITLE|TEXTAREA)$/.test(el.tagName)) fn(t, el, txt.replace(/\s+/g, ' '))
    }
  }
  K.range = (t) => { const r = document.createRange(); r.selectNodeContents(t); return r }
  K.lines = (t, clip) => [...K.range(t).getClientRects()].map((q) => (clip ? K.clipTo(q, clip) : q)).filter((q) => q.width > 1 && q.height > 1)
  K.rows = (rects) => { const tops = []; for (const r of rects) if (!tops.some((y) => Math.abs(y - r.top) < r.height * 0.5)) tops.push(r.top); return tops.length }
  K.srOnly = (cs) => cs.clip === 'rect(0px, 0px, 0px, 0px)' || /inset\((50%|100%)/.test(cs.clipPath)
  K.need = (size, weight) => (size >= 24 || (size >= 18.66 && weight >= 700) ? 3 : 4.5)

  // ---------- what is painted behind a point ----------
  // Linear and radial gradients are sampled exactly at the point; other gradients give every stop as a candidate.
  const colourAt = (body, L, t) => {
    const stops = []
    let rest = body
    for (const c of body.match(COLOR) || []) {
      const after = rest.slice(rest.indexOf(c) + c.length), pos = after.match(/^\s*(-?[\d.]+)(%|px)/)
      stops.push({ c: K.rgba(c), p: pos ? parseFloat(pos[1]) / (pos[2] === 'px' ? L : 100) : null }); rest = after
    }
    if (stops.length < 2) return null
    stops[0].p ??= 0; stops[stops.length - 1].p ??= 1
    for (let i = 1; i < stops.length - 1; i++) if (stops[i].p === null) { let j = i; while (stops[j].p === null) j++; for (let k = i; k < j; k++) stops[k].p = stops[i - 1].p + (stops[j].p - stops[i - 1].p) * (k - i + 1) / (j - i + 1) }
    if (t <= stops[0].p) return [stops[0].c]
    for (let i = 1; i < stops.length; i++) if (t <= stops[i].p) {
      // browsers mix premultiplied colours, so a fade to transparent keeps its hue
      const u = (t - stops[i - 1].p) / Math.max(1e-6, stops[i].p - stops[i - 1].p), p = stops[i - 1].c, q = stops[i].c, alpha = p[3] + (q[3] - p[3]) * u
      return [[0, 1, 2].map((k) => alpha ? (p[k] * p[3] * (1 - u) + q[k] * q[3] * u) / alpha : 0).concat(alpha)]
    }
    return [stops[stops.length - 1].c]
  }
  const sampleLinear = (layer, box, x, y) => {
    const m = layer.match(/^\s*linear-gradient\((.*)\)\s*$/s)
    if (!m) return null
    let body = m[1], angle = 180
    const head = body.match(/^\s*(-?[\d.]+deg|to [a-z ]+)\s*,/)
    if (head) {
      body = body.slice(head[0].length)
      angle = head[1].endsWith('deg') ? parseFloat(head[1]) : { 'to top': 0, 'to right': 90, 'to bottom': 180, 'to left': 270, 'to top right': 45, 'to right top': 45, 'to bottom right': 135, 'to right bottom': 135, 'to bottom left': 225, 'to left bottom': 225, 'to top left': 315, 'to left top': 315 }[head[1].trim()] ?? 180
    }
    const a = angle * Math.PI / 180, L = Math.abs(box.width * Math.sin(a)) + Math.abs(box.height * Math.cos(a)) || 1
    return colourAt(body, L, ((x - (box.left + box.width / 2)) * Math.sin(a) - (y - (box.top + box.height / 2)) * Math.cos(a)) / L + 0.5)
  }
  const sampleRadial = (layer, box, x, y) => {
    const m = layer.match(/^\s*radial-gradient\((.*)\)\s*$/s), from = m ? m[1].search(COLOR) : -1
    if (from < 0) return null
    const [shape, at = '50% 50%'] = m[1].slice(0, from).replace(/,\s*$/, '').split(/\bat\b/).map((s) => s.trim())
    const len = (v, full) => { v = { left: '0%', top: '0%', center: '50%', right: '100%', bottom: '100%' }[v] || v; return /^-?[\d.]+%$/.test(v) ? parseFloat(v) / 100 * full : /^-?[\d.]+px$/.test(v) ? parseFloat(v) : NaN }
    const [px, py = 'center', more] = at.split(/\s+/), cx = len(px, box.width), cy = len(py, box.height), size = shape.match(/-?[\d.]+(?:px|%)/g)
    let rx, ry
    if (size) { rx = len(size[0], box.width); ry = size[1] ? len(size[1], box.height) : rx }
    else {
      const pick = /closest/.test(shape) ? Math.min : Math.max, dx = pick(Math.abs(cx), Math.abs(box.width - cx)), dy = pick(Math.abs(cy), Math.abs(box.height - cy)), side = /side/.test(shape)
      if (/circle/.test(shape)) rx = ry = side ? pick(dx, dy) : Math.hypot(dx, dy)
      else { rx = dx * (side ? 1 : Math.SQRT2); ry = dy * (side ? 1 : Math.SQRT2) }
    }
    return more || !(rx > 0 && ry > 0) || Number.isNaN(cx + cy) ? null : colourAt(m[1].slice(from), rx, Math.hypot((x - box.left - cx) / rx, (y - box.top - cy) / ry))
  }
  const gradients = (cs, box, x, y) => {
    const tiled = !/^(auto|cover|100%( 100%)?)(, (auto|cover|100%( 100%)?))*$/.test(cs.backgroundSize)
    if (/fixed/.test(cs.backgroundAttachment)) box = { left: 0, top: 0, width: innerWidth, height: innerHeight }
    return cs.backgroundImage.split(/,(?=\s*(?:repeating-)?(?:linear|radial|conic)-gradient)/).filter((l) => l.includes('gradient')).map((l) => l.replace(/(,\s*none)+\s*$/, ''))   // a plain colour after the gradients is a layer called none
      .map((l) => (box && (sampleLinear(l, box, x, y) || (!tiled && sampleRadial(l, box, x, y)))) || K.stops(l)).filter((g) => g.length)
  }
  const covering = (e, which) => {
    const ps = getComputedStyle(e, which)
    if (ps.content === 'none' || ps.content === 'normal' || !/absolute|fixed/.test(ps.position)) return null
    const r = e.getBoundingClientRect()
    return parseFloat(ps.width) < r.width * 0.5 || parseFloat(ps.height) < r.height * 0.5 ? null : ps
  }
  const pageBg = () => {
    const white = [255, 255, 255, 1], b = K.rgba(getComputedStyle(document.body).backgroundColor), h = K.rgba(getComputedStyle(document.documentElement).backgroundColor)
    // with color-scheme: dark and no background of its own the canvas is near-black, not white
    const dark = /dark/.test(getComputedStyle(document.documentElement).colorScheme) && (A.media('(prefers-color-scheme: dark)') || !/light/.test(getComputedStyle(document.documentElement).colorScheme))
    const base = h[3] > 0 ? K.over(h, white) : dark ? [18, 18, 18, 1] : white
    return b[3] > 0 ? K.over(b, base) : base
  }
  // Returns { media: true } over a photo, video or canvas, otherwise a list of candidate colours.
  K.backdrop = (el, x, y) => {
    const stack = document.elementsFromPoint(x, y)
    const layers = []   // top to bottom; each is a list of candidate colours
    let by = document.body, grad = false
    const paint = (cs, box) => {
      if (cs.backgroundImage !== 'none' && !/text/.test(cs.webkitBackgroundClip || cs.backgroundClip || '')) {
        if (/url\(/.test(cs.backgroundImage)) return 'media'
        for (const g of gradients(cs, box, x, y)) { layers.push(g); grad = true; if (g.every((c) => c[3] >= 0.99)) return 'opaque' }
      }
      const c = K.rgba(cs.backgroundColor)
      if (c[3] > 0) { layers.push([c]); if (c[3] >= 0.99) return 'opaque' }
      return null
    }
    const done = () => {
      let cands = [pageBg()]
      for (const layer of layers.slice().reverse()) {
        cands = layer.flatMap((c) => cands.map((b) => K.over(c, b)))
        if (cands.length > 24) cands = cands.filter((_, k) => k % Math.ceil(cands.length / 24) === 0)
      }
      return { colours: cands, by, grad }
    }
    for (const e of stack.slice(Math.max(0, stack.indexOf(el)))) {
      const cs = getComputedStyle(e)
      by = e
      if (cs.mixBlendMode !== 'normal' && e !== document.documentElement) return { media: true, blend: true }
      if (/^(IMG|VIDEO|CANVAS|IFRAME|PICTURE|OBJECT|EMBED)$/.test(e.tagName)) return { media: true }
      if (e.namespaceURI === 'http://www.w3.org/2000/svg' && e !== el) {
        // a filled shape under the text is a background too
        if (/^(path|rect|circle|ellipse|polygon|image|use)$/.test(e.tagName) && !el.contains(e)) {
          if (e.tagName === 'image' || e.tagName === 'use' || /url\(/.test(cs.fill)) return { media: true }
          const c = cs.fill === 'none' ? [0, 0, 0, 0] : K.rgba(cs.fill).slice()
          c[3] *= parseFloat(cs.fillOpacity) * parseFloat(cs.opacity)
          if (c[3] > 0.02) { layers.push([c]); if (c[3] >= 0.99) return done() }
        }
        if (e.tagName !== 'svg') continue
      }
      for (const which of ['::after', '::before']) {
        const ps = covering(e, which)
        if (ps && parseInt(ps.zIndex) !== -1 && e !== el) { const r = paint(ps); if (r === 'media') return { media: true }; if (r) return done() }
      }
      const r = paint(cs, e.getBoundingClientRect())
      if (r === 'media') return { media: true }
      if (r) return done()
      for (const which of ['::before', '::after']) {
        const ps = covering(e, which)
        if (ps && (parseInt(ps.zIndex) === -1 || e === el)) { const r = paint(ps); if (r === 'media') return { media: true }; if (r) return done() }
      }
    }
    return done()
  }
  // Contrast of one text element at some points: the typical and the worst ratio, and the colours behind both.
  K.ratioAt = (el, points, colour) => {
    const cs = getComputedStyle(el), op = K.opacity(el)
    let fgs = [K.rgba(colour || (cs.webkitTextFillColor && cs.webkitTextFillColor !== 'currentcolor' ? cs.webkitTextFillColor : cs.color))]
    if (fgs[0][3] < 0.05) {   // gradient-filled text: judge its stops
      const holder = /text/.test(cs.webkitBackgroundClip || cs.backgroundClip || '') ? cs : null
      fgs = holder ? K.stops(holder.backgroundImage).filter((c) => c[3] > 0.5) : []
      if (!fgs.length) return null
    }
    let out = null
    for (const [x, y] of points) {
      const b = K.backdrop(el, x, y)
      if (b.media) return { media: true, blend: b.blend }
      const all = b.colours.flatMap((bg) => fgs.map((f) => { const fg = K.over([f[0], f[1], f[2], f[3] * op], bg); return { ratio: K.contrast(fg, bg), fg, bg } })).sort((p, q) => p.ratio - q.ratio)
      const typical = all[Math.floor(all.length / 2)], worst = all[0]
      if (!out || typical.ratio < out.typical.ratio) out = { typical, worst, by: b.by, grad: b.grad }
      if (worst.ratio < out.worst.ratio) out.worst = worst
    }
    return out && { ...out, faded: op < 0.98 ? op : 0 }
  }

  // nothing solid lies over this line of text right now
  K.clear = (el, x, y, w, h) => [[0.1, 0.5], [0.5, 0.2], [0.5, 0.85], [0.9, 0.5]].every(([fx, fy]) => {
    const above = document.elementsFromPoint(x + w * fx, y + h * fy), at = above.indexOf(el)
    return at >= 0 && !above.slice(0, at).some((e) => !el.contains(e) && K.opacity(e) > 0.4 && (/^(IMG|VIDEO|CANVAS)$/.test(e.tagName) || K.surface(e)?.fill))
  })

  // ---------- boxes with a surface of their own ----------
  K.flatBg = (el) => { let layers = []; for (let e = el; e && e.nodeType === 1; e = e.parentElement) { const c = K.rgba(getComputedStyle(e).backgroundColor); if (c[3] > 0) { layers.push(c); if (c[3] >= 0.99) break } } return layers.reverse().reduce((b, c) => K.over(c, b), pageBg()) }
  K.surface = (el, cs = getComputedStyle(el)) => {
    const side = (s) => parseFloat(cs['border' + s + 'Width']) >= 0.5 && !/none|hidden/.test(cs['border' + s + 'Style']) && K.rgba(cs['border' + s + 'Color'])[3] > 0.04
    const border = side('Left') && side('Right') && side('Top') && side('Bottom')
    const bg = K.rgba(cs.backgroundColor)
    let fill = false
    if (bg[3] > 0.02 && el.parentElement) { const under = K.flatBg(el.parentElement), own = K.over(bg, under); fill = Math.max(...[0, 1, 2].map((i) => Math.abs(own[i] - under[i]))) > 4 }
    if (cs.backgroundImage !== 'none' && !/text/.test(cs.webkitBackgroundClip || cs.backgroundClip || '')) fill = true
    const shadow = cs.boxShadow !== 'none' && (cs.boxShadow.match(COLOR) || []).some((c) => K.rgba(c)[3] > 0.03)
    return border || fill || shadow ? { border, fill, shadow } : null
  }
  K.sig = (el) => el.tagName + '.' + [...el.classList].filter((c) => !/^(is-|has-|active|selected|current|on$)/.test(c)).sort().join('.')
  const FOCUSABLE = 'a[href],button,input:not([type=hidden]),select,textarea,summary,[role=button],[role=link],[role=tab],[role=switch],[role=checkbox],[role=radio],[role=menuitem],[role=slider],[tabindex]:not([tabindex="-1"])'
  K.controls = (root = document) => [...root.querySelectorAll(FOCUSABLE)].filter(K.visible)
  K.all = () => [...document.body.querySelectorAll('*')].filter((e) => (e.namespaceURI !== 'http://www.w3.org/2000/svg' || e.tagName === 'svg') && !e.closest('#__ui_audit_marks'))
  K.settle = async (ms = 1500) => {
    const running = document.getAnimations().filter((a) => a.playState === 'running' && Number.isFinite(a.effect?.getComputedTiming().endTime))
    await Promise.race([Promise.all(running.map((a) => a.finished.catch(() => {}))), K.sleep(ms)])
  }
  K.style = (id, css) => { document.getElementById(id)?.remove(); if (css) { const s = document.createElement('style'); s.id = id; s.textContent = css; document.head.append(s) } }
  return true
}
