// What the audit needs inside the page while it hovers, tabs and clicks.
export function makeActions() {
  const A = window.__uiAudit, K = A.kit
  const LAYER = 'dialog[open],[role=dialog],[role=alertdialog],[role=menu],[role=listbox],[aria-modal=true],[popover]'
  const get = (ref) => { const el = K.refs[ref]; return el?.isConnected ? el : null }
  const LOOK = ['backgroundColor', 'backgroundImage', 'color', 'borderColor', 'borderWidth', 'boxShadow', 'transform', 'translate', 'scale', 'rotate', 'opacity', 'filter', 'textDecorationLine', 'outlineStyle', 'outlineWidth', 'outlineColor', 'fill', 'stroke', 'width', 'height', 'visibility']
  const one = (e, pseudo) => { const s = getComputedStyle(e, pseudo); return LOOK.map((k) => s[k]).join('|') }
  const look = (els) => els.map((e) => one(e) + one(e, '::before') + one(e, '::after')).join('~')
  A.look = (ref) => { const el = get(ref); return el && look([el, ...[...el.querySelectorAll('*')].slice(0, 14)]) }

  // bring a control into view and find a spot on it that is not covered
  A.point = (ref) => {
    const el = get(ref)
    if (!el || !K.visible(el) || K.off(el)) return null
    el.scrollIntoView({ block: 'center', inline: 'center', behavior: 'instant' })
    const r = el.getClientRects()[0]
    if (!r) return null
    for (const [fx, fy] of [[0.5, 0.5], [0.25, 0.5], [0.75, 0.5], [0.5, 0.25]]) {
      const x = r.left + r.width * fx, y = r.top + r.height * fy, hit = document.elementFromPoint(x, y)
      if (hit && (el.contains(hit) || hit.closest('label')?.control === el)) return { x, y }
    }
    return null
  }
  const ratios = (el) => {
    const out = []
    K.eachText((t, e, txt) => {
      if (!K.visible(e) || K.decorative(e)) return
      const q = K.lines(t, K.clipBox(e))[0], cs = getComputedStyle(e)
      if (!q || q.top < 0 || q.bottom > K.vh()) return
      const c = K.ratioAt(e, [[q.left + q.width / 2, q.top + q.height / 2]])
      if (c && !c.media) out.push({ e, txt, ...c.typical, need: K.need(parseFloat(cs.fontSize), parseInt(cs.fontWeight) || 400) })
    }, el)
    return out
  }

  // ---------- hover ----------
  const settled = '[disabled],[aria-disabled=true],[aria-selected=true],[aria-current]:not([aria-current=false]),[aria-pressed=true],[aria-checked=true]'
  A.hoverTargets = () => {
    const seen = new Set()
    return K.controls().filter((e) => !e.matches('input,select,textarea') && !e.matches(settled) && !K.decorative(e) && K.surface(e) && e.innerText?.trim() !== undefined).filter((e) => { const k = K.sig(e) + getComputedStyle(e).backgroundColor; return seen.has(k) ? false : seen.add(k) }).slice(0, 14).map(K.ref)
  }
  A.isSet = (ref) => !!get(ref)?.matches(settled)
  A.readable = (ref) => { const el = get(ref); return el ? ratios(el).map(({ txt, ratio, need, fg, bg }) => ({ txt, ratio, need, fg: K.hex(fg), bg: K.hex(bg), fix: K.advice(fg, bg, need) })) : [] }
  // a disabled control that looks exactly like a working one
  A.disabledLook = () => {
    const face = (e) => ['backgroundColor', 'backgroundImage', 'color', 'opacity', 'filter', 'borderColor', 'boxShadow'].map((k) => getComputedStyle(e)[k]).join('|')
    const all = [...document.querySelectorAll('button,a,[role=button]')].filter(K.visible), off = all.filter((e) => e.matches('[disabled],[aria-disabled=true]'))
    return off.filter((d) => all.some((e) => !e.matches('[disabled],[aria-disabled=true]') && K.sig(e) === K.sig(d) && face(e) === face(d))).map(K.ref)
  }

  // ---------- focus ----------
  A.focusProbe = () => {
    const el = document.activeElement
    if (!el || el === document.body || el === document.documentElement) return { none: true }
    const vw = K.vw(), vh = K.vh(), label = el.labels?.[0] || el.closest('label')
    const onScreen = (e) => { const c = K.clipTo(e.getBoundingClientRect(), K.clipBox(e)); return c.width > 2 && c.height > 2 && c.right > 1 && c.left < vw - 1 && c.bottom > 1 && c.top < vh - 1 && K.opacity(e) > 0.06 && getComputedStyle(e).visibility !== 'hidden' }
    if (!onScreen(el)) el.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'instant' })
    // a hidden native input is fine when something visible next to it lights up instead
    const near = [...new Set([el, el.parentElement, el.parentElement?.parentElement, ...[...(el.parentElement?.children || [])].slice(0, 10), label, ...(label ? [...label.querySelectorAll('*')].slice(0, 6) : []), ...[...el.querySelectorAll('*')].slice(0, 8)].filter(Boolean))].filter(onScreen)
    const sideways = document.scrollingElement.scrollWidth > vw + 1 && A.inFlow(el)   // reported as overflow already
    const shown = onScreen(el) || sideways || !!(label && onScreen(label)), on = look(near), clip = K.clipTo(el.getBoundingClientRect(), K.clipBox(el))
    const hit = shown && document.elementFromPoint(Math.min(vw - 1, Math.max(0, clip.left + clip.width / 2)), Math.min(vh - 1, Math.max(0, clip.top + clip.height / 2)))
    const bar = hit && !el.contains(hit) && !hit.contains(el) && K.pinned(hit), b = bar && !bar.contains(el) && bar.getBoundingClientRect()
    const out = { ref: K.ref(el), name: K.snip(el, 34) || K.sel(el), covered: b && clip.top >= b.top - 1 && clip.bottom <= b.bottom + 1 ? K.sel(bar) : null }
    el.blur()
    out.marked = on !== look(near); out.shown = shown || out.marked
    return out
  }

  // ---------- clicks ----------
  A.clickables = () => {
    const groups = {}, face = (e) => { const s = getComputedStyle(e); return [s.backgroundColor, s.color, s.fontWeight, s.boxShadow, s.borderColor].join('|') }
    // a tab that is already open looks different from its neighbours, or says so in a class
    const chosen = (e) => { const kin = [...(e.parentElement?.children || [])].filter((k) => k !== e && k.tagName === e.tagName); return /(^|[\s_-])(active|current|selected|checked|on)(\s|$)/.test(e.className?.baseVal ?? e.className ?? '') || /^(active|on|open|checked)$/.test(e.dataset.state || '') || (kin.length > 1 && !kin.some((k) => face(k) === face(e)) && kin.some((k, i) => kin.some((o, j) => i !== j && face(o) === face(k)))) }
    return K.controls().filter((e) => {
      if (!e.matches('button,summary,[role=button],[role=tab],[role=switch],[role=menuitem],input[type=button],a[aria-haspopup],a[aria-expanded]') || e.matches(settled) || K.decorative(e)) return false
      if (e.form && e.matches('button:not([type=button]):not([type=reset]),input[type=submit]')) return false   // the form check covers these
      if (e.closest('a[href]')) return false
      return true
    }).filter((e) => { const g = K.sig(e) + K.ref(e.parentElement), first = /^(\d|:|\s)+$/.test(K.name(e)); groups[g] = (groups[g] || 0) + 1; return groups[g] <= (first ? 1 : 3) })
      .map((e) => ({ ref: K.ref(e), group: K.sig(e) + K.ref(e.parentElement), name: K.snip(e, 34) || K.sel(e), chosen: chosen(e), limit: /^(prev|back\b|fewer|decrease|less|minus|undo|clear|reset|[−–←-]|назад|предыдущ|меньше|уменьш|очист|сброс)/i.test(K.name(e)), popup: e.matches('[aria-haspopup]:not([aria-haspopup=false]),[aria-expanded],[popovertarget],[commandfor]') }))
  }
  const layers = () => {
    const out = []
    for (const e of K.all()) {
      if (out.some((o) => o.contains(e)) || !(e.matches(LAYER) || /absolute|fixed/.test(getComputedStyle(e).position)) || !K.visible(e)) continue
      const r = e.getBoundingClientRect()
      if (r.width > 60 && r.height > 28 && (e.innerText || '').trim().length > 1) out.push(e)
    }
    return new Set(out)
  }
  A.arm = async () => {
    A.records = []
    A.observer ||= new MutationObserver((l) => A.records.push(...l))
    A.observer.observe(document, { subtree: true, childList: true, characterData: true, characterDataOldValue: true, attributes: true, attributeOldValue: true })
    await K.sleep(110)   // clocks, tickers and canvases that change on their own do not count as an answer
    A.records.push(...A.observer.takeRecords())
    A.ambient = new Set(A.records.map((r) => r.target)); A.records = []
    A.before = { url: location.href, y: scrollY, media: [...document.querySelectorAll('video,audio')].map((m) => m.paused).join(), full: document.fullscreenElement, layers: layers() }
    return true
  }
  A.outcome = async (ref) => {
    await K.settle(500)
    const el = get(ref), first = new Map(), added = []
    A.records.push(...A.observer.takeRecords()); A.observer.disconnect()
    const bar = el?.closest('nav,[role=navigation],[role=tablist]')
    let changed = 0, beyond = 0   // beyond: changes outside the row of tabs the button sits in
    const count = (node) => { changed++; if (!bar?.contains(node)) beyond++ }
    for (const r of A.records) {
      if (A.ambient.has(r.target)) continue
      if (r.type === 'childList') { if ([...r.addedNodes].some((n) => n.isConnected) || r.removedNodes.length) { count(r.target); r.addedNodes.forEach((n) => n.isConnected && added.push(n.textContent || '')) } continue }
      const key = r.type === 'attributes' ? r.attributeName : '#text', seen = first.get(r.target) || {}
      if (!(key in seen)) seen[key] = r.oldValue
      first.set(r.target, seen)
    }
    // a class that was set on press and taken away again is not a result
    for (const [t, seen] of first) for (const [k, old] of Object.entries(seen)) { const now = k === '#text' ? t.data : t.getAttribute(k); if (now !== old && t.isConnected) { count(t); if (k === '#text') added.push(now) } }
    const b = A.before, active = document.activeElement, fresh = [...layers()].filter((l) => !b.layers.has(l) && !(el && l.contains(el)))
    const owns = (e) => { for (let p = e, i = 0; p && i < 6; p = p.parentElement, i++) { if (A.listens.has(p) || p.onclick) return true; for (const k in p) if (k.startsWith('__reactProps$') && p[k]?.onClick) return true } return false }
    const lit = !!el && (el.matches('[aria-current]:not([aria-current=false]),[aria-selected=true],[aria-pressed=true]') || /(^|[\s_-])(active|current|selected|on)(\s|$)/.test(el.className?.baseVal ?? el.className ?? ''))
    return {
      gone: !el, changed, lit: lit && !!bar && changed > 0 && !beyond, url: location.href !== b.url, focus: !!active && active !== document.body && active !== el && !el?.contains(active), scrolled: Math.abs(scrollY - b.y) > 8,
      media: [...document.querySelectorAll('video,audio')].map((m) => m.paused).join() !== b.media, full: document.fullscreenElement !== b.full,
      layer: fresh.length ? K.ref(fresh.sort((p, q) => (q.matches(LAYER) - p.matches(LAYER)) || q.getBoundingClientRect().width * q.getBoundingClientRect().height - p.getBoundingClientRect().width * p.getBoundingClientRect().height)[0]) : null,
      wired: el ? owns(el) : true, canvas: !!document.querySelector('canvas'), text: added.join(' ').slice(0, 400), alert: [...document.querySelectorAll('[role=alert],[aria-invalid=true],[aria-live=assertive]')].some((e) => K.visible(e)),
    }
  }
  // a menu, dialog or popover that has just opened
  A.inspectLayer = (ref, trigger) => {
    const el = get(ref), by = '"' + K.snip(get(trigger) || el, 24) + '"'
    if (!el) return null
    const r = el.getBoundingClientRect(), vw = K.vw(), vh = K.vh(), top = el.matches(':modal') || (el.matches('[popover]') && el.matches(':popover-open')), fixed = top || getComputedStyle(el).position === 'fixed'
    const clip = top ? { left: 0, right: vw, top: 0, bottom: vh } : K.clipBox(el.parentElement), win = { left: Math.max(0, clip.left), right: Math.min(vw, clip.right), top: fixed ? Math.max(0, clip.top) : clip.top, bottom: fixed ? Math.min(vh, clip.bottom) : clip.bottom }
    const v = K.clipTo(r, win), share = Math.max(0, v.width) * Math.max(0, v.height) / (r.width * r.height), scrolls = /auto|scroll/.test(getComputedStyle(el).overflowY)
    if (share < 0.93 && !(scrolls && v.width >= r.width - 2) && !(r.height > vh && v.width >= r.width - 2)) K.add('FAIL', 'popup-cut', 'What ' + by + ' opens is cut off: ' + Math.round(share * 100) + '% of it is visible', el, { key: K.sel(el), fix: 'Open it in the top layer (popover or <dialog>), or remove overflow: hidden from its ancestors and flip it when it hits the edge.' })
    else {
      const x = Math.min(vw - 1, Math.max(0, v.left + v.width / 2)), y = Math.min(vh - 1, Math.max(0, v.top + Math.min(v.height / 2, 60))), hit = document.elementFromPoint(x, y)
      if (hit && y > v.top && y < v.bottom && !el.contains(hit) && !hit.contains(el)) K.add('FAIL', 'popup-cut', 'What ' + by + ' opens lies underneath ' + K.sel(hit), el, { key: K.sel(el), fix: 'Open it in the top layer (popover or <dialog>), or raise its z-index above ' + K.sel(hit) + '.' })
    }
    const faint = new Map()
    for (const c of ratios(el)) if (c.ratio < c.need - 0.05 && !c.e.closest('[disabled],[aria-disabled=true]')) { const k = K.hex(c.fg) + K.hex(c.bg); if (!faint.has(k)) faint.set(k, c) }
    for (const [key, c] of faint) K.add('FAIL', 'contrast', 'After opening ' + by + ': ' + K.hex(c.fg) + ' on ' + K.hex(c.bg) + ' is ' + c.ratio.toFixed(2) + ':1, needs ' + c.need + ':1: "' + c.txt.slice(0, 28) + '"', c.e, { key, fix: K.advice(c.fg, c.bg, c.need) })
    K.eachText((t, e, txt) => { if (K.visible(e)) A.spill(e, txt, K.lines(t, K.clipBox(e))) }, el)
    A.flush()
    // opening content that pushes the page down is an accordion: Escape and focus moves are not expected
    const floats = top || /absolute|fixed/.test(getComputedStyle(el).position)
    return { floats, modal: el.matches('dialog:modal,[aria-modal=true],[role=dialog],[role=alertdialog]'), inside: el.contains(document.activeElement) }
  }
  A.layerState = (ref, trigger) => { const el = K.refs[ref], t = get(trigger); return { open: !!el?.isConnected && K.visible(el), back: !!t && (document.activeElement === t || t.contains(document.activeElement)), lost: document.activeElement === document.body } }

  // ---------- forms ----------
  A.forms = () => [...document.forms].filter(K.visible).map((f) => {
    const send = [...f.querySelectorAll('button:not([type=button]):not([type=reset]),input[type=submit]')].find((b) => K.visible(b) && !b.matches('[disabled],[aria-disabled=true]'))
    const fields = [...f.elements].filter((e) => e.matches('input:not([type=hidden]):not([type=submit]):not([type=button]):not([type=checkbox]):not([type=radio]):not([type=range]),textarea') && K.visible(e) && !e.disabled)
    return send && fields.some((e) => !e.value) ? { ref: K.ref(f), send: K.ref(send), name: K.snip(send, 30), native: !f.noValidate && !f.checkValidity() } : null
  }).filter(Boolean).slice(0, 3)
  return true
}
