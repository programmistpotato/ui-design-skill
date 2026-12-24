// Layout checks that run inside the page: alignment, spacing, reach and fit. Uses the kit from page_kit.mjs.

// Checks shared by the full audit and the quick look at every other width.
export function makeLayout() {
  const A = window.__uiAudit, K = A.kit
  const lines = (el) => { const out = []; K.eachText((t) => out.push(...K.lines(t)), el); return out }
  const SLIDER = /carousel|slider|swiper|splide|embla|marquee|ticker|track/i
  const sliding = (el) => { for (let e = el; e && e !== document.body; e = e.parentElement) if (SLIDER.test(e.className?.baseVal ?? e.className ?? '') || /carousel/.test(e.getAttribute('aria-roledescription') || '')) return true; return false }
  A.inFlow = (el) => { for (let e = el; e && e !== document.body; e = e.parentElement) { const cs = getComputedStyle(e); if (/absolute|fixed/.test(cs.position) || cs.transform !== 'none') return false } return true }

  // content past the right edge: the page scrolls sideways, or overflow: hidden makes it unreachable
  A.sideways = () => {
    const vw = K.vw(), sw = document.scrollingElement.scrollWidth
    const locked = [document.documentElement, document.body].some((e) => /hidden|clip/.test(getComputedStyle(e).overflowX))
    const holder = (e) => { for (let p = e.parentElement; p && p !== document.body; p = p.parentElement) if (getComputedStyle(p).overflowX !== 'visible') return p; return null }
    const past = K.all().filter((e) => { const r = e.getBoundingClientRect(); return r.right > vw + 1 && r.width > 0 && K.visible(e) }).sort((a, b) => a.getBoundingClientRect().width - b.getBoundingClientRect().width)
    if (sw > vw + 1 && !locked) {
      const c = past.filter((e) => !holder(e) && getComputedStyle(e).position !== 'fixed')[0]
      K.add('FAIL', 'overflow', 'The page scrolls sideways: ' + sw + 'px of content in a ' + vw + 'px screen', c, { key: 'page', fix: 'Fix the widest child' + (c ? ' (' + K.sel(c) + ')' : '') + ': max-width: 100%, flex-wrap: wrap, minmax(0, 1fr) or min-width: 0. Do not hide it with overflow-x: hidden on body.' })
      return
    }
    const cut = past.filter((e) => {
      const h = holder(e)
      if (h ? !/hidden|clip/.test(getComputedStyle(h).overflowX) || h.getBoundingClientRect().width < vw - 4 : !locked) return false
      if (K.decorative(e) || !A.inFlow(e) || sliding(e)) return false
      const r = e.getBoundingClientRect(), control = e.matches('a[href],button,input,select,textarea')
      if (!control && ![...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) return false
      if (r.left >= vw - 4) return control && r.left < vw * 1.6
      return control ? r.right > vw + 4 : lines(e).some((q) => q.right > vw + 4)
    })
    if (cut.length) K.add('FAIL', 'cut-off', cut.length + ' element(s) run past the right edge and overflow-x: hidden makes them unreachable: "' + K.snip(cut[0], 30) + '"', cut, { key: 'cut', fix: 'Let the row wrap or shrink (flex-wrap: wrap, min-width: 0, max-width: 100%) instead of hiding the overflow.' })
  }

  // short labels that break onto two lines
  A.wrapped = () => {
    const bad = K.controls().filter((el) => {
      if (el.matches('input,select,textarea') || el.querySelector('br') || el.getBoundingClientRect().height > 130 || K.decorative(el)) return false
      if (el.tagName === 'A' && getComputedStyle(el).display === 'inline' && (el.parentElement?.textContent.trim().length || 0) > K.name(el).length + 10) return false   // a link inside a sentence
      const runs = []; K.eachText((t, e, txt) => runs.push({ t, txt }), el)
      return runs.length === 1 && runs[0].txt.length <= 28 && runs[0].txt.split(' ').length <= 4 && (K.surface(el) || el.closest('nav,header,[role=tablist]')) && K.rows(K.lines(runs[0].t)) > 1
    })
    if (bad.length) K.add('WARN', 'wrapped-label', bad.length + ' short label(s) break onto two lines: ' + bad.slice(0, 4).map((e) => '"' + K.snip(e, 24) + '"').join(', '), bad, { key: 'wrapped', fix: 'white-space: nowrap on the label, then give the row room: flex-wrap, smaller gaps or shorter words.' })
  }

  // text that runs past the card or panel it sits on, and lines painted on top of each other
  let spilled = [], piled = []
  A.spill = (el, txt, rects) => {
    let card = el
    for (; card && card !== document.body; card = card.parentElement) {
      const c = getComputedStyle(card)
      if (c.display !== 'inline' && K.surface(card, c)) break
      if (/absolute|fixed/.test(c.position)) return   // an annotation that is placed there on purpose
    }
    if (!card || card === document.body || K.tilted(card)) return
    const b = card.getBoundingClientRect()
    if (b.width < K.vw() - 4 && b.width > 40 && rects.some((q) => q.right > b.right + 2 || q.left < b.left - 2 || q.bottom - q.height * 0.18 > b.bottom + 3)) spilled.push({ el, txt, card })
  }
  A.collide = (list, seen = new Set()) => {
    // the middle of the line box is where the letters are; its top and bottom are air
    const ink = (q) => ({ left: q.left, right: q.right, top: q.top + q.height * 0.2, bottom: q.bottom - q.height * 0.18, width: q.width, height: q.height * 0.62 })
    list = list.filter((a) => !K.tilted(a.el)).map((a) => ({ ...a, lines: a.lines.map(ink) })).map((a) => ({ ...a, top: Math.min(...a.lines.map((q) => q.top)), bottom: Math.max(...a.lines.map((q) => q.bottom)) })).sort((a, b) => a.top - b.top)
    for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length && list[j].top < list[i].bottom; j++) {
      const a = list[i], c = list[j]
      if (a.el === c.el || a.el.contains(c.el) || c.el.contains(a.el) || K.scrollsY(a.el) !== K.scrollsY(c.el)) continue
      const hit = a.lines.some((p) => c.lines.some((q) => {
        const w = Math.min(p.right, q.right) - Math.max(p.left, q.left), h = Math.min(p.bottom, q.bottom) - Math.max(p.top, q.top)
        return w > 4 && h > 3 && w * h > 0.2 * Math.min(p.width * p.height, q.width * q.height)
      }))
      const key = [K.sel(a.el), K.sel(c.el)].sort().join()
      if (hit && !seen.has(key)) { seen.add(key); piled.push({ a, c }) }
    }
  }
  A.flush = () => {
    if (spilled.length) { const s = spilled[0]; K.add('FAIL', 'text-spill', (spilled.length > 1 ? spilled.length + ' texts run' : 'Text runs') + ' outside the card: "' + s.txt.slice(0, 32) + '" in ' + K.sel(s.card), [...new Set(spilled.map((x) => x.el))], { key: 'spill', fix: 'Let the card grow (min-height, no fixed height), let grid columns shrink with minmax(0, 1fr), or let the text wrap: min-width: 0 and overflow-wrap: anywhere.' }) }
    if (piled.length) { const p = piled[0]; K.add('FAIL', 'text-collision', (piled.length > 1 ? piled.length + ' pairs of texts overlap' : 'Texts overlap') + ': "' + p.a.txt.slice(0, 24) + '" and "' + p.c.txt.slice(0, 24) + '"', [...new Set(piled.flatMap((x) => [x.a.el, x.c.el]))], { key: 'pile', fix: 'Give both their own row or column; remove the negative margin, fixed height or absolute position that stacks them.' }) }
    spilled = []; piled = []
  }

  // two controls fighting for the same tap
  A.overlaps = () => {
    const list = K.controls().filter((e) => !K.decorative(e) && getComputedStyle(e).pointerEvents !== 'none' && !e.matches('[type=range],[type=checkbox],[type=radio]') && !K.tilted(e)).slice(0, 160).map((e) => ({ e, rects: [...e.getClientRects()].map((q) => K.clipTo(q, K.clipBox(e))).filter((q) => q.width > 3 && q.height > 3) })).filter((o) => o.rects.length)
    const bad = []
    for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) {
      const { e: a, rects: ps } = list[i], { e: c, rects: qs } = list[j]
      let share = 0
      for (const p of ps) for (const q of qs) { const w = Math.min(p.right, q.right) - Math.max(p.left, q.left), h = Math.min(p.bottom, q.bottom) - Math.max(p.top, q.top); if (w > 4 && h > 4) share = Math.max(share, w * h / Math.min(p.width * p.height, q.width * q.height)) }
      if (!share || a.contains(c) || c.contains(a) || K.pinned(a) !== K.pinned(c) || (a.parentElement === c.parentElement && K.sig(a) === K.sig(c)) || K.scrollsX(a) !== K.scrollsX(c) || K.scrollsY(a) !== K.scrollsY(c)) continue   // a fan of equal things, or a bar over something that scrolls, is a choice
      // a button inside a field, or a link stretched under one, is a normal pattern
      if (share > 0.2 && share < 0.95 && !(a.matches('input,textarea') || c.matches('input,textarea'))) bad.push([a, c])
    }
    if (bad.length) K.add('FAIL', 'control-overlap', '"' + K.snip(bad[0][0], 22) + '" and "' + K.snip(bad[0][1], 22) + '" overlap, so taps land on the wrong one', bad.flat(), { key: 'overlap', fix: 'Put them in one flex row with a gap, or let the row wrap.' })
  }

  // text cut by a parent: a whole line outside is a closed panel, half a line is a mistake
  A.cutLines = () => {
    const out = []
    for (const el of A.texts) {
      if (!el.isConnected || !K.visible(el) || K.decorative(el) || sliding(el)) continue
      let box = null
      for (let e = el; e && e !== document.body; e = e.parentElement) {
        const cs = getComputedStyle(e)
        if (/auto|scroll/.test(cs.overflowY + cs.overflowX) || cs.textOverflow === 'ellipsis' || cs.webkitLineClamp !== 'none' || (cs.maskImage || cs.webkitMaskImage || 'none') !== 'none') { box = null; break }
        if (/hidden|clip/.test(cs.overflowY)) { box = e; break }
      }
      if (!box) continue
      const b = box.getBoundingClientRect(), own = []
      for (const n of el.childNodes) if (n.nodeType === 3 && n.textContent.trim()) own.push(...K.lines(n))
      if (own.some((q) => q.top < b.bottom - 3 && q.bottom - b.bottom > q.height * 0.3) || own.some((q) => q.bottom > b.top + 3 && b.top - q.top > q.height * 0.3)) out.push(el)
    }
    return out
  }

  // how many lines of a text lie outside the box that clips it
  A.linesOut = (el) => {
    for (let e = el; e && e !== document.body; e = e.parentElement) {
      const cs = getComputedStyle(e)
      if (/auto|scroll/.test(cs.overflowY) || cs.textOverflow === 'ellipsis' || cs.webkitLineClamp !== 'none') return 0
      if (!/hidden|clip/.test(cs.overflowY)) continue
      const b = e.getBoundingClientRect(), own = []
      for (const n of el.childNodes) if (n.nodeType === 3 && n.textContent.trim()) own.push(...K.lines(n))
      return own.filter((q) => (q.top + q.bottom) / 2 > b.bottom || (q.left + q.right) / 2 > b.right).length
    }
    return 0
  }

  // Blocks that keep their place in the layout but never show, and controls that need a hover to appear.
  A.hidden = async (opts) => {
    const vw = K.vw(), vh = K.vh(), reveals = []
    const scan = (rules) => { for (const r of rules) { if (r.selectorText?.includes(':hover') && (parseFloat(r.style.opacity) > 0.3 || r.style.visibility === 'visible' || (r.style.display && r.style.display !== 'none'))) for (const s of r.selectorText.split(',')) if (s.includes(':hover')) reveals.push(s.replace(/:hover/g, '').trim()); if (r.cssRules) scan(r.cssRules) } }
    for (const s of document.styleSheets) { try { scan(s.cssRules) } catch {} }
    const onHover = (e) => reveals.some((s) => { try { return e.matches(s || '*') } catch { return false } })
    const CONTROL = 'a[href],button,input,select,textarea,[role=button]'
    const unseen = (e) => { const cs = getComputedStyle(e); return parseFloat(cs.opacity) < 0.06 || cs.visibility === 'hidden' }
    const gone = [], hover = [], stuck = []
    for (const e of K.all()) {
      if (!unseen(e) || gone.some((g) => g.contains(e)) || hover.some((g) => g.contains(e))) continue
      const r = e.getBoundingClientRect(), words = (e.textContent || '').trim()
      if (r.width < 16 || r.height < 12 || K.decorative(e) || e.closest('dialog:not([open]),details:not([open]),[role=tabpanel],[role=dialog],[role=menu],[role=listbox],[role=tooltip],[popover]')) continue
      if (e.matches('input[type=checkbox],input[type=radio],input[type=file],input[type=range]')) continue   // drawn by its label
      const useful = e.matches(CONTROL) || e.querySelector(CONTROL)
      if (onHover(e)) { if (useful && opts.mobile) hover.push(e); continue }
      let out = false
      for (let p = e; p && p !== document.body; p = p.parentElement) if (/absolute|fixed/.test(getComputedStyle(p).position)) { out = true; break }
      if (!out && r.width >= 40 && r.height >= 16 && (words.length > 20 || r.height > 40) && (words.length > 2 || useful || e.querySelector('img,video,canvas'))) gone.push(e)
    }
    for (const e of gone.slice(0, 8)) {
      e.scrollIntoView({ block: 'center', behavior: 'instant' })
      await K.sleep(420); await K.settle(800)
      if (!e.isConnected || !unseen(e)) continue
      const r = e.getBoundingClientRect(), x = Math.min(Math.max(r.left + r.width / 2, 0), vw - 1), y = Math.min(Math.max(r.top + r.height / 2, 0), vh - 1)
      // another layer of a cross-fade is showing in the same place
      if (document.elementsFromPoint(x, y).some((o) => !o.contains(e) && !e.contains(o) && o.innerText?.trim() && !unseen(o))) continue
      stuck.push(e)
    }
    return { hover, stuck }
  }

  // header links and the button that opens them on small screens
  A.nav = () => {
    const vw = K.vw()
    const zone = [...document.querySelectorAll('header,nav,[role=navigation],[role=banner]')].filter((e) => !e.closest('footer'))
    const links = [...new Set(zone.flatMap((z) => [...z.querySelectorAll('a[href]' + (z.matches('nav,[role=navigation]') ? ',button,[role=tab]' : ''))]))].filter((a) => K.visible(a) && a.getBoundingClientRect().left < vw).map((a) => K.name(a).toLowerCase()).filter(Boolean)
    const menu = [...document.querySelectorAll('button,summary,label,[role=button],a')].some((b) => {
      if (!K.visible(b)) return false
      const r = b.getBoundingClientRect(), near = zone.some((z) => z.contains(b)) || r.top < 140 || K.pinned(b)
      return near && (b.matches('[aria-expanded],[aria-haspopup],[aria-controls],[popovertarget],[commandfor],summary') || /menu|navigation|меню|навигац/i.test(K.name(b)) || (!K.name(b) || !b.innerText?.trim()) && /menu|burger|nav|toggle/i.test(b.className?.baseVal ?? b.className ?? ''))
    })
    return { links: [...new Set(links)], menu }
  }
  return true
}

// ---------- spacing and alignment ----------
export function craft(opts) {
  const A = window.__uiAudit, K = A.kit, vw = K.vw(), vh = K.vh()
  K.home()
  const all = K.all().filter(K.visible), memo = new Map()
  const surf = (e) => { if (!memo.has(e)) memo.set(e, K.surface(e)); return memo.get(e) }
  const rect = (e) => e.getBoundingClientRect(), px = (n) => Math.round(n) + 'px'
  const flow = (e) => { const cs = getComputedStyle(e); return /static|relative|sticky/.test(cs.position) && cs.float === 'none' && cs.display !== 'inline' && cs.display !== 'contents' }
  const tilted = K.tilted, alike = (els) => new Set(els.map((e) => [...e.children].map((c) => c.tagName).join())).size === 1
  const same = (list, key, tol) => { const v = list.map(key); return Math.max(...v) - Math.min(...v) <= tol }
  const spread = (v) => Math.max(...v) - Math.min(...v)
  const skip = (e) => K.decorative(e) || tilted(e)

  // ---------- siblings that should match ----------
  const gaps = [], rows = [], ragged = []
  for (const p of all) {
    const kids = [...p.children].filter((c) => K.visible(c) && flow(c))
    if (kids.length < 2 || kids.length > 40 || new Set(kids.map(K.sig)).size !== 1 || /^(TBODY|TR|THEAD|SELECT|SVG)$/i.test(p.tagName)) continue
    const rs = kids.map(rect)
    if (kids.length >= 3) {
      const column = same(rs, (r) => r.left, 1.5) && rs.every((r, i) => !i || r.top >= rs[i - 1].bottom - 1), row = same(rs, (r) => r.top, 1.5) && rs.every((r, i) => !i || r.left >= rs[i - 1].right - 1)
      if (column || row) {
        const g = rs.slice(1).map((r, i) => (column ? r.top - rs[i].bottom : r.left - rs[i].right)), mode = g.slice().sort((a, b) => a - b)[Math.floor(g.length / 2)]
        const odd = g.filter((v) => Math.abs(v - mode) > 2.5)
        const near = odd.every((v) => v < mode * 2.2 && v > mode * 0.4)   // a clearly larger gap is a group, not a slip
        if (odd.length && near && odd.length <= g.length / 2 && spread(g) < 60 && rs[0].width > 24 && !skip(p)) gaps.push({ p, mode, odd })
      }
    }
    if (kids.length <= 6 && same(rs, (r) => r.top, 2) && rs.every((r) => r.width >= 140 && r.height >= 60) && spread(rs.map((r) => r.left)) > 40 && Math.max(...rs.map((r) => r.width)) < Math.min(...rs.map((r) => r.width)) * 1.05 && alike(kids) && kids.every((k) => surf(k)) && kids.every((k) => k.innerText.trim()) && !skip(p)) {
      if (spread(rs.map((r) => r.height)) > 6) rows.push({ p, h: rs.map((r) => Math.round(r.height)) })
      else {
        const last = kids.map((k) => [...k.querySelectorAll('a[href],button,[role=button]')].filter(K.visible).at(-1))
        if (last.every(Boolean) && new Set(last.map(K.sig)).size === 1) { const at = last.map((c, i) => rect(c).top - rs[i].top); if (spread(at) > 6) ragged.push({ last, d: Math.round(spread(at)) }) }
      }
    }
  }
  // cards that stand in one column on screen, whatever containers they come from
  const nest = (e) => { for (let p = e.parentElement; p && p !== document.body; p = p.parentElement) if (surf(p) && rect(p).width < vw - 4) return true; return false }
  const stack = {}, lines = []
  K.eachText((t, el) => { if (K.visible(el) && !K.pinned(el)) lines.push(...K.lines(t)) })
  for (const e of all) { const r = rect(e); if (surf(e) && r.height >= 40 && r.width >= 140 && r.width < vw - 4 && !e.matches('button,a,input,select,textarea,img,video,canvas') && !e.closest('nav,header,[role=navigation],[role=tablist],[role=toolbar]') && A.inFlow(e) && !K.pinned(e) && !skip(e) && !nest(e)) (stack[Math.round(r.left / 2) + '/' + Math.round(r.right / 2)] ||= []).push({ e, r }) }
  for (const col of Object.values(stack)) {
    col.sort((a, b) => a.r.top - b.r.top)
    // only neighbours with nothing written between them
    const g = col.slice(1).map((c, i) => ({ v: c.r.top - col[i].r.bottom, a: col[i], b: c })).filter((x) => x.v > -1 && !lines.some((q) => q.top > x.a.r.bottom - 1 && q.bottom < x.b.r.top + 1 && q.right > x.a.r.left && q.left < x.a.r.right))
    if (g.length < 3) continue
    const mode = g.map((x) => x.v).sort((a, b) => a - b)[Math.floor(g.length / 2)], odd = g.filter((x) => mode - x.v > 2.5 || (x.v - mode > 2.5 && x.v < mode * 2.2))
    if (mode >= 6 && odd.length && odd.length < g.length / 2) gaps.push({ p: odd[0].b.e, mode, odd: [odd[0].v] })
  }
  if (gaps.length) K.add('WARN', 'uneven-gaps', 'Equal items have unequal gaps: ' + px(gaps[0].mode) + ' between most, ' + px(gaps[0].odd[0]) + ' at one', gaps.map((g) => g.p), { key: 'gaps', fix: 'Space the list with gap on the parent and remove margins from the children.' })
  if (rows.length) K.add('WARN', 'uneven-row', 'Cards side by side have different heights: ' + rows[0].h.join(', ') + 'px', rows.map((r) => r.p), { key: 'rows', fix: 'align-items: stretch (grid default) and let the card fill its cell.' })
  if (ragged.length) K.add('WARN', 'ragged-actions', 'Buttons in a row of cards sit up to ' + ragged[0].d + 'px apart in height', ragged.flatMap((r) => r.last), { key: 'ragged', fix: 'Make the card a flex column and give the button margin-top: auto.' })

  // ---------- controls that share a row ----------
  const controls = K.controls().filter((c) => !K.decorative(c)), boxed = controls.filter((c) => surf(c) && !c.matches('[type=checkbox],[type=radio],[type=range],[type=color]') && rect(c).height >= 24 && rect(c).height <= 84)
  const uneven = []
  for (let i = 0; i < boxed.length; i++) for (let j = i + 1; j < Math.min(boxed.length, i + 6); j++) {
    const a = boxed[i], b = boxed[j], home = a.parentElement
    if (!(home.contains(b) || home.parentElement?.contains(b)) || home === document.body || a.contains(b)) continue
    const p = rect(a), q = rect(b), over = Math.min(p.bottom, q.bottom) - Math.max(p.top, q.top), apart = Math.max(q.left - p.right, p.left - q.right)
    if (over < 0.6 * Math.min(p.height, q.height) || apart < -1 || apart > 40) continue
    const dh = Math.abs(p.height - q.height), dy = Math.abs((p.top + p.bottom) / 2 - (q.top + q.bottom) / 2)
    if ((dh >= 2 && dh <= 12) || (dh < 2 && dy >= 2 && dy <= 12)) uneven.push({ a, b, p, q, dh })
  }
  if (uneven.length && !skip(uneven[0].a)) { const u = uneven[0]; K.add('WARN', 'uneven-controls', u.dh >= 2 ? 'Controls in one row have different heights: "' + K.snip(u.a, 18) + '" ' + px(u.p.height) + ', "' + K.snip(u.b, 18) + '" ' + px(u.q.height) : '"' + K.snip(u.a, 18) + '" and "' + K.snip(u.b, 18) + '" are not on one line', uneven.flatMap((x) => [x.a, x.b]), { key: 'uneven', fix: 'Give every control in the row the same height token (44 or 48px) and align-items: center.' }) }

  // ---------- words in one row that do not stand on one line ----------
  const lifted = []
  for (const p of all) {
    const cs = getComputedStyle(p)
    if (!/flex|grid/.test(cs.display) || /column/.test(cs.flexDirection)) continue
    const items = [...p.children].filter((c) => K.visible(c) && /static|relative/.test(getComputedStyle(c).position)).map((c) => {
      const runs = []
      K.eachText((t, el) => { if (!K.decorative(el) && K.visible(el)) { const s = getComputedStyle(el); for (const q of K.lines(t)) runs.push({ q, look: Math.round(parseFloat(s.fontSize)) + s.fontFamily }) } }, c)
      return { c, runs }
    })
    if (items.length < 2 || items.length > 6 || items.some((o) => K.rows(o.runs.map((r) => r.q)) > 1) || skip(p)) continue
    // same face and size, no pill or button around them, side by side
    const plain = items.filter((o) => o.runs.length && new Set(o.runs.map((r) => r.look)).size === 1 && !surf(o.c) && !o.c.matches('button,a,input') && ![...o.c.querySelectorAll('*')].some((e) => surf(e)))
    for (let i = 1; i < plain.length; i++) {
      const a = plain[i - 1], b = plain[i], d = b.runs[0].q.bottom - a.runs[0].q.bottom
      if (a.runs[0].look === b.runs[0].look && Math.abs(d) >= 2 && Math.abs(d) < a.runs[0].q.height * 0.6 && b.runs[0].q.left >= a.runs[0].q.right - 1) lifted.push({ a: a.c, b: b.c, d })
    }
  }
  if (lifted.length) K.add('WARN', 'uneven-baseline', '"' + K.snip(lifted[0].b, 20) + '" stands ' + px(Math.abs(lifted[0].d)) + (lifted[0].d > 0 ? ' lower' : ' higher') + ' than "' + K.snip(lifted[0].a, 20) + '" in the same row', lifted.flatMap((x) => [x.a, x.b]), { key: 'baseline', fix: 'align-items: baseline on the row; move an emoji or icon out of the text so it does not push the line.' })

  // ---------- labels and icons off the middle of their button ----------
  const off = []
  for (const c of boxed) {
    if (c.matches('input,select,textarea')) continue
    const r = rect(c), items = [], cs = getComputedStyle(c)
    let texts = 0
    K.eachText((t, e) => { if (!K.srOnly(getComputedStyle(e)) && K.visible(e)) { const l = K.lines(t); if (l.length) { texts++; items.push(...l) } } }, c)
    const pics = [...c.querySelectorAll('svg,img')].filter(K.visible)
    items.push(...pics.map(rect))
    if (!items.length || K.rows(items) > 1 || tilted(c)) continue
    const mid = (a, b) => (Math.min(...items.map((q) => q[a])) + Math.max(...items.map((q) => q[b]))) / 2
    const dy = mid('top', 'bottom') - (r.top + r.bottom) / 2, dx = mid('left', 'right') - (r.left + r.right) / 2
    const alone = texts + pics.length === 1 && ![...c.querySelectorAll('*')].some((e) => surf(e)), centred = (pics.length === 1 && !texts) || cs.justifyContent === 'center' || (cs.textAlign === 'center' && !/flex|grid/.test(cs.display))
    if (Math.abs(dy) > 2.4 || (alone && centred && Math.abs(dx) > 2.6)) off.push({ c, dx: alone && centred ? dx : 0, dy })
  }
  if (off.length) { const o = off[0]; K.add('WARN', 'off-center', off.length + ' button(s) do not centre their content: "' + K.snip(o.c, 22) + '" is ' + [Math.abs(o.dy) > 2.4 && px(Math.abs(o.dy)) + ' too ' + (o.dy > 0 ? 'low' : 'high'), Math.abs(o.dx) > 2.6 && px(Math.abs(o.dx)) + ' too far ' + (o.dx > 0 ? 'right' : 'left')].filter(Boolean).join(' and '), off.map((x) => x.c), { key: 'off', fix: 'display: inline-flex; align-items: center; justify-content: center, with equal padding on both sides.' }) }

  // ---------- text against the edges ----------
  const tight = new Map(), edge = []
  K.eachText((t, el, txt) => {
    if (!K.visible(el) || K.decorative(el) || el.closest('svg,button,a,input,select,textarea,label,summary,table,code,pre,kbd,nav,[role=tab]')) return
    const own = K.lines(t)
    if (!own.length) return
    if (vw < 600 && own.some((q) => (q.left < 9 && q.left > -2) || (q.right > vw - 9 && q.right < vw + 2)) && !K.scrollsX(el) && A.inFlow(el) && txt.length > 3) edge.push({ el, d: Math.max(0, Math.min(...own.map((q) => Math.min(q.left, vw - q.right)))) })
    let s = el
    while (s && s !== document.body && !(getComputedStyle(s).display !== 'inline' && surf(s))) s = s.parentElement
    if (!s || s === document.body) return
    const b = rect(s), look = surf(s)
    if (!(look.border || look.fill) || b.width < 120 || b.height < 40 || b.width > vw - 4 || K.scrollsX(el)) return
    const cs = getComputedStyle(s), l = Math.min(...own.map((q) => q.left)) - b.left - parseFloat(cs.borderLeftWidth), r = b.right - parseFloat(cs.borderRightWidth) - Math.max(...own.map((q) => q.right)), top = Math.min(...own.map((q) => q.top)) - b.top
    const d = Math.min(l, own.length > 1 ? r : 99)
    if ((d < 7 && d > -2) || (top < 1.5 && top > -2 && b.height > 60)) { const now = tight.get(s); if (!now || d < now.d) tight.set(s, { d: Math.max(0, Math.min(d, top < 1.5 ? top : 99)), txt }) }
  })
  const pinched = [...tight].filter(([s]) => !tilted(s))
  if (pinched.length) K.add('WARN', 'tight-padding', 'Text sits ' + px(pinched[0][1].d) + ' from the edge of its box: "' + pinched[0][1].txt.slice(0, 30) + '"', pinched.map(([s]) => s), { key: 'pinched', fix: 'Pad the box: 16px on phones, 20–28px on desktop.' })
  if (edge.length) K.add('WARN', 'edge-tight', 'Text sits ' + px(Math.min(...edge.map((e) => e.d))) + ' from the edge of the screen: "' + K.snip(edge[0].el, 30) + '"', edge.map((e) => e.el), { key: 'edge', fix: 'Keep a 16–20px side margin on phones: padding-inline on the section or container.' })

  // ---------- sections that start on slightly different lines ----------
  const kidsOf = (r) => [...r.children].filter((c) => K.visible(c) && flow(c))
  let root = document.querySelector('main,[role=main]') || document.body
  for (let k = kidsOf(root); k.length === 1 && !surf(k[0]); k = kidsOf(root)) root = k[0]
  const start = (block) => {
    const r0 = rect(block)
    if (surf(block) && r0.width < vw - 2) return { x: r0.left, air: 1.8 }
    let min = Infinity, air = 1.8
    const seen = (x, room) => { if (x < min) { min = x; air = room } }
    const walk = (e) => {
      const cs = getComputedStyle(e), r = rect(e)
      if (!K.visible(e) || K.decorative(e) || /absolute|fixed/.test(cs.position)) return
      if (e !== block && r.width < vw - 2 && cs.display !== 'inline' && (surf(e) || /^(IMG|VIDEO|CANVAS|PICTURE|svg|TABLE|IFRAME)$/.test(e.tagName))) { if (r.left > 2 && !/^(IMG|VIDEO|CANVAS|PICTURE|svg)$/.test(e.tagName)) seen(r.left, 1.8); return }
      if (cs.textAlign !== 'center') for (const n of e.childNodes) if (n.nodeType === 3 && n.textContent.trim()) for (const q of K.lines(n)) seen(q.left, Math.max(1.8, parseFloat(cs.fontSize) * 0.2))   // big letters are pulled out to line up by eye
      if (/center/.test(cs.justifyContent) && /flex|grid/.test(cs.display) && e !== block) return
      for (const c of e.children) walk(c)
    }
    walk(block); return { x: min, air }
  }
  const moving = (b) => getComputedStyle(b).transform !== 'none' || b.getAnimations().some((a) => a.playState === 'running')
  const blocks = [...new Set([document.querySelector('body > header'), ...kidsOf(root), document.querySelector('body > footer')])].filter((b) => b && K.visible(b) && !moving(b)).map((b) => ({ b, ...start(b) })).filter((o) => o.x > 2 && o.x < vw * 0.6)
  if (blocks.length >= 3) {
    const main = blocks.map((o) => blocks.filter((p) => Math.abs(p.x - o.x) <= 1)).sort((a, b) => b.length - a.length)[0], line = main[0].x
    const stray = blocks.filter((o) => Math.abs(o.x - line) > o.air && Math.abs(o.x - line) <= 20)
    if (main.length >= 2 && main.length >= blocks.length * 0.4 && stray.length) K.add('WARN', 'edge-drift', 'Sections nearly line up: most start at ' + px(line) + ', "' + K.snip(stray[0].b, 24) + '" starts at ' + px(stray[0].x), stray.map((o) => o.b), { key: 'drift', fix: 'Use one container (same max-width and side padding) for every section, header and footer included.' })
  }

  // ---------- corners ----------
  const radii = {}, pairs = []
  for (const e of all) {
    const s = surf(e), r = rect(e)
    if (!s || r.width < 24 || r.height < 24 || K.decorative(e)) continue
    const v = parseFloat(getComputedStyle(e).borderTopLeftRadius) || 0, isPill = v >= Math.min(r.width, r.height) / 2 - 1 || /%/.test(getComputedStyle(e).borderTopLeftRadius)
    if (v >= 2 && !isPill) (radii[Math.round(v)] ||= []).push(e)
    let p = e.parentElement; while (p && p !== document.body && !surf(p)) p = p.parentElement
    if (!p || p === document.body || isPill) continue
    const o = rect(p), R = parseFloat(getComputedStyle(p).borderTopLeftRadius) || 0, dx = r.left - o.left, dy = r.top - o.top, d = Math.min(dx, dy)
    if (R >= 12 && R < Math.min(o.width, o.height) / 2 - 1 && dx >= 2 && dy >= 2 && dx < R && dy < R && (v > R + 1 || (v <= 2 && R - d >= 8))) pairs.push({ e, v, R, d })
  }
  const steps = Object.keys(radii).map(Number).sort((a, b) => a - b), distinct = steps.filter((v, i) => !i || v - steps[i - 1] > 1)
  if (distinct.length > 6) K.add('WARN', 'radii', distinct.length + ' different corner radii (' + steps.join(', ') + 'px)', null, { key: 'radii', fix: 'Keep a system of three plus the pill: shell, card, inner = card radius − padding.' })
  if (pairs.length >= 2) K.add('INFO', 'radius-nesting', pairs.length + ' inner corners do not follow their card (' + px(pairs[0].v) + ' inside ' + px(pairs[0].R) + ' at ' + px(pairs[0].d) + ')', pairs.map((x) => x.e), { key: 'nesting', fix: 'inner radius = outer radius − the gap between them.' })

  // ---------- what the first view asks for ----------
  const above = controls.filter((c) => { const r = rect(c); return r.top < vh - 20 && r.bottom > 0 && r.left < vw && r.right > 0 })
  const strong = above.filter((c) => {
    const s = surf(c), r = rect(c)
    if (!s?.fill || c.matches('input,select,textarea,[role=tab],[role=radio],[role=option],[role=switch],[aria-pressed],[aria-selected],[aria-checked],[aria-current]') || r.width * r.height < 1800 || !c.innerText?.trim()) return false
    if ([...(c.parentElement?.children || [])].filter((k) => K.sig(k) === K.sig(c)).length >= 5) return false   // a set of options, not a set of actions
    const under = K.flatBg(c.parentElement)
    return K.contrast(K.over(K.rgba(getComputedStyle(c).backgroundColor), under), under) >= 2.5
  })
  const byBg = {}
  for (const c of strong) (byBg[getComputedStyle(c).backgroundColor] ||= new Map()).set(K.name(c).toLowerCase(), c)
  const loud = Object.values(byBg).sort((a, b) => b.size - a.size)[0]
  if (loud && loud.size >= 3) K.add('WARN', 'competing-actions', loud.size + ' equally strong buttons in the first view: ' + [...loud.values()].slice(0, 4).map((c) => '"' + K.snip(c, 20) + '"').join(', '), [...loud.values()], { key: 'loud', fix: 'Keep one filled button for the main task and make the rest tonal, outlined or text.' })
  if (opts.mobile && !above.some((c) => !c.closest('nav') && rect(c).top > 90)) K.add('INFO', 'no-action', 'The first phone screen has nothing to tap besides navigation', null, { key: 'first', fix: 'Bring the main action above the fold.' })

  // ---------- holes in the page ----------
  const fixedStage = all.some((e) => getComputedStyle(e).position === 'fixed' && rect(e).width * rect(e).height > vw * vh * 0.5)
  if (!fixedStage) {
    const ink = []
    const add = (r) => { if (r.width > 4 && r.height > 4) ink.push([r.top, r.bottom]) }
    K.eachText((t, el) => { if (K.visible(el)) K.lines(t).forEach(add) })
    for (const e of all) {
      const cs = getComputedStyle(e)
      if (/^(IMG|VIDEO|CANVAS|svg|IFRAME|TABLE|HR)$/.test(e.tagName) || e.matches('input,button,select,textarea') || cs.backgroundImage !== 'none' || (surf(e) && rect(e).height < vh * 0.5)) add(rect(e))
      if (cs.position === 'sticky' && rect(e).height > vh * 0.4) add(rect(e.parentElement))   // a pinned scene fills its whole track
      if (parseFloat(cs.opacity) < 0.1) add(rect(e))
    }
    for (const e of K.all()) if (parseFloat(getComputedStyle(e).opacity) < 0.1 || getComputedStyle(e).visibility === 'hidden') add(rect(e))   // reported as hidden-content instead
    ink.sort((a, b) => a[0] - b[0])
    let end = ink[0]?.[1] ?? 0, hole = null
    for (const [t, b] of ink) { if (t - end > vh * 0.75 && (!hole || t - end > hole.h)) hole = { y: end, h: t - end }; end = Math.max(end, b) }
    if (hole) K.add('WARN', 'empty-band', 'Nothing is shown for ' + px(hole.h) + ' starting ' + px(hole.y) + ' down the page', null, { key: 'hole', fix: 'Remove the spacer or fixed height, or check that the content of this section renders.' })
  }
  return true
}

// ---------- can people get to everything? ----------
export async function reach(opts) {
  const A = window.__uiAudit, K = A.kit, vw = K.vw(), vh = K.vh()
  const go = (y) => scrollTo({ top: y, behavior: 'instant' })

  const { hover, stuck } = await A.hidden(opts)
  if (hover.length) K.add('WARN', 'hover-only', hover.length + ' control(s) appear only on hover, which touch screens do not have: "' + K.snip(hover[0], 24) + '"', hover, { key: 'hover', fix: 'Show them by default and hide them only inside @media (hover: hover), with :focus-within as well.' })
  if (stuck.length) K.add('FAIL', 'hidden-content', stuck.length + ' block(s) stay invisible even after scrolling to them: "' + (stuck[0].textContent || '').trim().replace(/\s+/g, ' ').slice(0, 40) + '"', stuck, { key: 'stuck', fix: 'The reveal never fires. Check the class name and the observer threshold, and make visible the default so a broken script cannot hide content.' })

  // ---------- fixed bars over the first and last lines ----------
  const bars = K.all().filter((e) => getComputedStyle(e).position === 'fixed' && K.visible(e)).map((e) => {
    const wide = [e, ...e.querySelectorAll('*')].filter((c) => K.visible(c) && K.surface(c)).sort((a, b) => b.getBoundingClientRect().width - a.getBoundingClientRect().width)[0]
    return wide && { e, cover: wide }
  }).filter((b) => { if (!b) return false; const r = b.cover.getBoundingClientRect(); return r.width > vw * 0.4 && r.height > 24 && r.height < vh * 0.45 })
  const under = (bar) => {
    const c = bar.cover.getBoundingClientRect(), hits = []
    const test = (el, q) => { const x = (q.left + q.right) / 2, y = (q.top + q.bottom) / 2; if (x > c.left && x < c.right && y > c.top + 2 && y < c.bottom - 2 && !bar.e.contains(el) && !K.pinned(el) && bar.e.contains(document.elementFromPoint(Math.min(vw - 1, Math.max(0, x)), Math.min(vh - 1, Math.max(0, y))))) hits.push(el) }
    K.eachText((t, el) => { if (K.visible(el) && !K.decorative(el)) K.lines(t, K.clipBox(el)).forEach((q) => test(el, q)) })
    return [...new Set(hits)]
  }
  if (bars.length) for (const [where, y, near] of [['The end of the page', K.docH(), (r) => r.bottom > vh - 48], ['The start of the page', 0, (r) => r.top < 48]]) {
    go(y); await K.sleep(160)
    for (const bar of bars) {
      if (!near(bar.cover.getBoundingClientRect()) || !K.visible(bar.e)) continue
      const hits = under(bar)
      if (hits.length) K.add('FAIL', 'fixed-covers', where + ' is stuck behind the fixed bar ' + K.sel(bar.e) + ': "' + K.snip(hits[0], 36) + '"', hits, { key: where, fix: y ? 'Add padding-bottom to the page: bar height + 24px + env(safe-area-inset-bottom).' : 'Add padding-top to the page equal to the bar height, or use position: sticky.' })
    }
  }

  for (const p of K.all().filter((e) => /auto|scroll/.test(getComputedStyle(e).overflowY) && e.scrollHeight > e.clientHeight + 24 && e.clientHeight > 120 && K.visible(e)).slice(0, 8)) {
    p.scrollIntoView({ block: 'center', behavior: 'instant' }); p.scrollTo({ top: p.scrollHeight, behavior: 'instant' }); await K.sleep(120)
    const hits = []
    let by = null
    K.eachText((t, el) => {
      if (!K.visible(el) || K.decorative(el)) return
      for (const q of K.lines(t, K.clipBox(el))) { const x = (q.left + q.right) / 2, y = (q.top + q.bottom) / 2, hit = x > 0 && y > 0 && x < vw && y < vh && document.elementFromPoint(x, y); if (hit && !p.contains(hit) && !hit.contains(p)) { hits.push(el); by ||= hit } }
    }, p)
    if (hits.length) K.add('FAIL', 'fixed-covers', 'The end of a scrolling panel is stuck behind ' + K.sel(by) + ': "' + K.snip(hits[0], 36) + '"', hits, { key: 'panel ' + K.sel(p), fix: 'Add padding-bottom to the panel: the height of the bar over it plus 16–24px.' })
  }

  // ---------- jump links that land under the header ----------
  const targets = [...new Set([...document.querySelectorAll('a[href^="#"]')].map((a) => { try { return document.getElementById(decodeURIComponent(a.getAttribute('href').slice(1))) } catch { return null } }))].filter((t) => t && K.visible(t) && t !== document.body && !K.pinned(t)).slice(0, 12)
  const landed = []
  for (const t of targets) {
    t.scrollIntoView({ block: 'start', behavior: 'instant' })
    await K.sleep(90)
    const max = K.docH() - vh
    if (scrollY < 4 || scrollY >= max - 2) continue
    const header = Math.max(0, ...K.all().filter((e) => /fixed|sticky/.test(getComputedStyle(e).position) && !e.contains(t) && !t.contains(e)).map((e) => e.getBoundingClientRect()).filter((r) => r.top <= 24 && r.bottom > 0 && r.height < vh * 0.4 && r.width > vw * 0.5).map((r) => r.bottom))
    const first = []; K.eachText((n, el) => { if (first.length < 3 && K.visible(el)) first.push(...K.lines(n)) }, t)
    const top = Math.min(...first.map((q) => q.top))
    if (header && first.length && top < header - 3 && top > -vh) landed.push({ t, d: Math.round(header - top) })
  }
  if (landed.length) K.add('WARN', 'anchor-hidden', landed.length + ' jump link(s) land under the header: "' + K.snip(landed[0].t, 28) + '" is ' + landed[0].d + 'px behind it', landed.map((l) => l.t), { key: 'landed', fix: '[id] { scroll-margin-top: header height + 24px }.' })

  // ---------- controls that something lies on top of ----------
  const blocked = new Map()
  const lid = (c) => {   // what covers the control at every point that is on screen, or null
    let by = null, tried = 0
    for (const r of [...c.getClientRects()].slice(0, 3)) {
      const q = K.clipTo(r, K.clipBox(c))
      if (q.width < 6 || q.height < 6) continue
      for (const [fx, fy] of [[0.5, 0.5], [0.12, 0.5], [0.88, 0.5], [0.5, 0.15], [0.5, 0.85], [0.12, 0.15], [0.88, 0.85]]) {
        const x = q.left + q.width * fx, y = q.top + q.height * fy
        if (x < 0 || y < 0 || x >= vw || y >= vh) continue
        tried++
        const hit = document.elementFromPoint(x, y)
        if (!hit || c.contains(hit) || hit.contains(c) || [...(c.labels || [])].some((l) => l.contains(hit)) || hit.closest('label')?.control === c || hit.closest('dialog,[role=dialog],[aria-modal=true],[popover]')) return null
        by ||= hit
      }
    }
    return tried ? by : null
  }
  for (const c of K.controls().slice(0, 120)) {
    if (K.decorative(c) || K.off(c) || K.tilted(c)) continue
    let by = null
    for (const block of ['center', 'start', 'end']) { c.scrollIntoView({ block, inline: 'nearest', behavior: 'instant' }); by = lid(c); if (!by) break }
    if (!by) continue
    if (!blocked.has(by)) blocked.set(by, [])
    blocked.get(by).push(c)
  }
  for (const [by, list] of [...blocked].slice(0, 3)) K.add('FAIL', 'covered-control', list.length + ' control(s) cannot be clicked, ' + K.sel(by) + ' lies on top: "' + K.snip(list[0], 28) + '"', list, { fix: 'pointer-events: none on the decoration, or a higher z-index on the control.' })

  // ---------- a page that is taller than the screen but does not scroll ----------
  K.home()
  const lockedY = [document.documentElement, document.body].some((e) => /hidden|clip/.test(getComputedStyle(e).overflowY)) && !document.querySelector('dialog[open],[aria-modal=true]')
  let below = null
  if (lockedY) K.eachText((t, e) => {
    if (below || !K.visible(e) || K.decorative(e) || !A.inFlow(e) || e.getBoundingClientRect().top < vh + 24) return
    for (let p = e.parentElement; p && p !== document.body; p = p.parentElement) if (getComputedStyle(p).overflowY !== 'visible') return
    below = e
  })
  return { below: below ? K.ref(below) : null }
}

// ---------- the same page at another width ----------
export async function quick() {
  const A = window.__uiAudit, K = A.kit
  scrollTo(0, 0)
  A.sideways(); A.wrapped(); A.overlaps()
  const list = []
  K.eachText((t, el, txt) => {
    if (el.closest('svg') || !K.visible(el) || K.decorative(el) || K.srOnly(getComputedStyle(el))) return
    const rects = K.lines(t, K.clipBox(el))
    if (!rects.length) return
    A.spill(el, txt, rects)
    if (!K.pinned(el)) list.push({ el, txt, lines: rects })
  })
  A.collide(list); A.flush()
  const vh = K.vh(), vw = K.vw()
  // bars that eat a short screen
  const bars = K.all().filter((e) => /fixed|sticky/.test(getComputedStyle(e).position) && K.visible(e) && K.surface(e)).map((e) => ({ e, r: e.getBoundingClientRect() })).filter(({ r }) => r.width > vw * 0.6 && r.height < vh * 0.95 && (r.top <= 8 || r.bottom >= vh - 8))
  return { nav: A.nav(), bars: bars.reduce((s, b) => s + Math.min(b.r.height, vh), 0) / vh, barRefs: bars.map((b) => K.ref(b.e)) }
}

// ---------- readers who widen text spacing (WCAG 1.4.12) must not lose lines ----------
export async function spacing() {
  window.__uiAudit.kit.home()
  const A = window.__uiAudit, K = A.kit, before = new Set(A.cutLines()), shown = [...A.texts].filter((e) => e.isConnected && K.visible(e) && !K.decorative(e)), out = new Map(shown.map((e) => [e, A.linesOut(e)]))
  if (before.size) K.add('WARN', 'clipped-text', before.size + ' line(s) of text are cut in half by their box: "' + K.snip([...before][0], 34) + '"', [...before], { key: 'half', fix: 'Replace height with min-height, or remove overflow: hidden.' })
  K.style('__ui_space', '*:not(svg *) { line-height: 1.5 !important; letter-spacing: 0.12em !important; word-spacing: 0.16em !important }')
  await K.sleep(60)
  const cut = new Set(A.cutLines()), after = shown.filter((e) => (cut.has(e) && !before.has(e)) || A.linesOut(e) > out.get(e))
  if (after.length) K.add('WARN', 'text-spacing', after.length + ' text(s) lose lines when readers widen the spacing: "' + K.snip(after[0], 34) + '"', after, { key: 'spacing', fix: 'min-height instead of height on the box around the text.' })
  K.style('__ui_space')
  return true
}
