// The measurements. Each exported function runs inside the page and uses the kit from page_kit.mjs.
// Findings are { level, rule, msg, fix, where, refs }; categories live in rules.mjs.

// ---------- scroll through the page and read every line of text where it is painted ----------
export async function measure() {
  const A = window.__uiAudit, K = A.kit, vw = K.vw(), vh = K.vh()
  document.documentElement.style.scrollBehavior = 'auto'
  // elementsFromPoint skips pointer-events:none layers such as a fixed 3D canvas; count them while measuring
  K.style('__ui_pe', '*, *::before, *::after { pointer-events: auto !important }')
  const stats = { chars: 0, sizes: {}, families: {}, weights: {}, upper: 0, mono: 0, contrastChecked: 0, overMedia: 0, colours: [] }
  const seen = new WeakSet(), texts = new Set(), media = [], pairs = new Map(), small = [], collided = new Set(), covered = []

  const readView = (root) => {
    const inView = []
    K.eachText((t, el, txt) => {
      if (el.closest('svg')) return
      const r = K.range(t).getBoundingClientRect()
      if (r.width < 2 || r.height < 2 || r.bottom < 0 || r.top > vh || r.right < 0 || r.left > vw || !K.visible(el)) return
      const cs = getComputedStyle(el)
      if (K.srOnly(cs)) return
      const decorative = K.decorative(el), pinned = K.pinned(el), clip = K.clipBox(el), lines = K.lines(t, clip)
      if (!lines.length) return
      if (!decorative && !pinned) inView.push({ el, t, txt, lines })
      if (seen.has(t)) return
      const mid = lines[Math.floor((lines.length - 1) / 2)]
      if (mid.top > vh || mid.bottom < 0) return   // wait until the line itself is on screen
      seen.add(t); texts.add(el)
      const size = parseFloat(cs.fontSize), weight = parseInt(cs.fontWeight) || 400, n = txt.length
      const family = cs.fontFamily.split(',')[0].replace(/["']/g, '').trim()
      const picture = !!el.closest('[role="img"]')   // a drawn screen or chart has a type system of its own
      if (!picture) {
        stats.chars += n
        stats.sizes[Math.round(size)] = (stats.sizes[Math.round(size)] || 0) + n
        stats.families[family] = (stats.families[family] || 0) + n
        stats.weights[weight] = (stats.weights[weight] || 0) + n
      }
      if (!picture && size < 16 && (cs.textTransform === 'uppercase' || (n > 3 && txt === txt.toUpperCase() && /[A-ZА-Я]{3}/.test(txt))) && n < 40) {
        stats.upper++
        if (/mono|courier|menlo|consolas/i.test(cs.fontFamily)) stats.mono++
      }
      const ink = K.rgba(cs.color)
      if (!picture && ink[3] > 0.05 && K.chroma(ink) > 0.25) stats.colours.push({ h: K.hue(ink), w: n * size })
      if (decorative) return
      if (size < 10.9) small.push({ el, size })

      A.spill(el, txt, lines)

      // hidden behind something opaque that is not a pinned bar passing by
      if (!pinned) {
        const pts = [0.12, 0.5, 0.88].map((f) => [mid.left + mid.width * f, mid.top + mid.height / 2]).filter(([x, y]) => x > 0 && x < vw && y > 0 && y < vh)
        const panel = K.scrollsY(el)
        let hits = 0, by = null
        for (const [x, y] of pts) {
          const stack = document.elementsFromPoint(x, y), at = stack.indexOf(el)
          if (at < 1) continue
          const top = stack.slice(0, at).find((e) => !e.contains(el) && !el.contains(e) && !K.pinned(e) && !(panel && !panel.contains(e)) && K.opacity(e) > 0.9 &&
            (/^(IMG|VIDEO)$/.test(e.tagName) || K.rgba(getComputedStyle(e).backgroundColor)[3] > 0.9))
          // slides of one carousel lie on top of each other on purpose
          if (top && ![...(top.parentElement?.children || [])].some((s) => s !== top && s.contains(el) && K.sig(s) === K.sig(top))) { hits++; by = top }
        }
        if (hits >= 2) covered.push({ el, by, full: hits === pts.length, txt })
      }

      // contrast against what is really behind the text, at up to three points of the middle line
      if (K.off(el)) return
      const y = Math.min(Math.max(mid.top + mid.height / 2, 0), vh - 1)
      const pts = (mid.width > 60 ? [mid.left + 3, mid.left + mid.width / 2, mid.right - 3] : [mid.left + mid.width / 2]).map((x) => [Math.min(Math.max(x, 0), vw - 1), y])
      const c = K.ratioAt(el, pts)
      if (!c) return
      const need = K.need(size, weight)
      if (c.media) {
        stats.overMedia++
        if (!c.blend && !K.tilted(el) && !(root && (root.scrollTop || root.scrollLeft))) media.push({ ref: K.ref(el), txt: txt.slice(0, 40), need, size: Math.round(size), weight, fg: K.rgba(cs.color), shadow: cs.textShadow !== 'none', pinned: !!pinned, y0: scrollY,
          lines: lines.filter((q) => q.top >= 0 && q.bottom <= vh && K.clear(el, q.left, q.top, q.width, q.height)).slice(0, 4).map((q) => ({ x: q.left, y: q.top + (pinned ? 0 : scrollY), w: q.width, h: q.height })) })
        return
      }
      stats.contrastChecked++
      const bad = c.typical.ratio < need - 0.05 ? 'typical' : c.worst.ratio < need - 0.05 ? 'worst' : null
      if (!bad) return
      // one entry per colour pair; on a gradient, one per text colour
      const own = K.rgba(cs.color), id = c.grad ? K.hex(own) + ' on ' + K.sel(c.by) : K.hex(c[bad].fg) + K.hex(c[bad].bg), key = bad + id + need
      if (!pairs.has(key)) pairs.set(key, { bad, id, ...c[bad], grad: c.grad && c.by, need, size: Math.round(size), weight, faded: c.faded, own, els: [], txts: [] })
      const p = pairs.get(key); p.els.push(el); p.txts.push(txt.slice(0, 28))
      if (c[bad].ratio < p.ratio) Object.assign(p, c[bad], { size: Math.round(size), weight })
    }, root)
    A.collide(inView, collided)
  }

  const steps = Math.min(30, Math.ceil(K.docH() / vh))
  for (let s = 0; s < steps; s++) {
    scrollTo(0, s * vh)
    await K.sleep(s === 0 ? 50 : 220)
    await K.settle()
    readView()
  }
  // panels with their own scrollbar: app shells, lists, carousels
  const panels = K.all().filter((e) => {
    const cs = getComputedStyle(e), r = e.getBoundingClientRect()
    return r.width > 120 && r.height > 90 && K.visible(e) && ((/auto|scroll/.test(cs.overflowY) && e.scrollHeight > e.clientHeight + 24) || (/auto|scroll/.test(cs.overflowX) && e.scrollWidth > e.clientWidth + 24))
  }).slice(0, 8)
  for (const p of panels) {
    p.scrollIntoView({ block: 'center', behavior: 'instant' })
    const down = p.scrollHeight > p.clientHeight + 24 ? Math.min(12, Math.ceil(p.scrollHeight / p.clientHeight)) : 1
    const across = p.scrollWidth > p.clientWidth + 24 ? Math.min(6, Math.ceil(p.scrollWidth / p.clientWidth)) : 1
    for (let i = 0; i < down * across; i++) {
      p.scrollTo({ top: Math.floor(i / across) * p.clientHeight, left: (i % across) * p.clientWidth, behavior: 'instant' })
      await K.sleep(90); await K.settle(600)
      readView(p)
    }
    p.scrollTo({ top: 0, left: 0, behavior: 'instant' })
  }

  for (const p of pairs.values()) {
    const sample = [...new Set(p.txts)].slice(0, 3).map((t) => '"' + t + '"').join(', ') + (p.txts.length > 3 ? ' and ' + (p.txts.length - 3) + ' more' : '')
    const undimmed = p.faded && K.contrast(p.own, p.bg) >= p.need
    K.add(p.bad === 'typical' ? 'FAIL' : 'WARN', 'contrast', p.bad === 'typical'
      ? K.hex(p.fg) + ' on ' + (p.grad ? 'the gradient of ' + K.sel(p.grad) + ' (' + K.hex(p.bg) + ')' : K.hex(p.bg)) + ' is ' + p.ratio.toFixed(2) + ':1' + (p.grad && p.els.length > 1 ? ' at worst' : '') + ', needs ' + p.need + ':1 (' + p.size + 'px ' + p.weight + '): ' + sample
      : 'Drops to ' + p.ratio.toFixed(2) + ':1 over one end of its gradient, needs ' + p.need + ':1: ' + sample, p.els,
      { key: p.bad + p.id, fix: undimmed ? 'The colour passes at full strength: remove the opacity (' + p.faded.toFixed(2) + ') from the text or its parent.' : K.advice(p.fg, p.bg, p.need) + (p.grad ? ' Check both ends of the gradient.' : '') })
  }
  const byCover = new Map()
  for (const c of covered) { const k = K.ref(c.by); if (!byCover.has(k)) byCover.set(k, []); byCover.get(k).push(c) }
  for (const list of byCover.values()) K.add(list.some((c) => c.full) ? 'FAIL' : 'WARN', 'covered-text', list.length + ' line(s) of text sit behind ' + K.sel(list[0].by) + ': "' + list[0].txt.slice(0, 36) + '"', list.map((c) => c.el), { fix: 'Move the element out of the way or give the text a higher z-index in the same stacking context.' })
  if (small.length) {
    const min = Math.min(...small.map((s) => s.size))
    K.add('WARN', 'tiny-text', small.length + ' label(s) are smaller than 11px (down to ' + (+min.toFixed(1)) + 'px): "' + K.snip(small[0].el, 28) + '"', small.map((s) => s.el), { key: 'small', fix: 'Use at least 12px, 13px for anything people must read. If it is a picture of a screen, mark it role="img" with a label.' })
  }
  K.style('__ui_pe'); K.home(); A.flush()
  await K.sleep(200)
  A.texts = texts; A.stats = stats
  return { media }
}

// ---------- everything that can be read from layout and markup once the page has settled ----------
export async function structure(opts) {
  const A = window.__uiAudit, K = A.kit, vw = K.vw(), vh = K.vh(), stats = A.stats, texts = A.texts
  await K.settle(800)
  const all = K.all(), controls = K.controls(), bodyText = document.body.innerText || ''
  const lines = (el) => { const out = []; K.eachText((t) => out.push(...K.lines(t)), el); return out }

  // ---------- the page as a whole ----------
  const something = controls.length || all.some((e) => /^(IMG|VIDEO|CANVAS|svg)$/.test(e.tagName) && K.visible(e) && e.getBoundingClientRect().width > 40)
  if (bodyText.trim().length < 20 && !something) K.add('FAIL', 'blank-page', 'Nothing is rendered: the page is empty after loading', null, { fix: 'Read the console error below, fix the script that crashed, and reload.' })
  const vp = document.querySelector('meta[name=viewport]')?.content || ''
  if (opts.mobile && !/width\s*=/.test(vp)) K.add('FAIL', 'viewport-meta', 'No viewport meta tag, so phones draw the desktop page and shrink it', null, { fix: 'Add <meta name="viewport" content="width=device-width, initial-scale=1"> to <head>.' })
  const maxScale = parseFloat((vp.match(/maximum-scale\s*=\s*([\d.]+)/) || [])[1])
  if (/user-scalable\s*=\s*(no|0)/.test(vp) || maxScale < 2) K.add('FAIL', 'zoom-disabled', 'The viewport tag stops people from zooming in', null, { fix: 'Remove maximum-scale and user-scalable from the viewport meta tag.' })
  const title = document.title.trim()
  if (!title || /^(document|vite app|vite \+ .*|react app|create next app|next\.js app|untitled.*|page title|title|index|home|my app|app|website|заголовок|документ|без названия)$/i.test(title))
    K.add('WARN', 'page-title', title ? 'The browser tab says "' + title + '"' : 'The page has no title', null, { fix: 'Name the page and the product, for example "Night boats · Harbour Ferry".' })

  const letters = bodyText.match(/\p{L}/gu) || []
  if (letters.length > 60) {
    const scripts = [['Cyrillic', /\p{Script=Cyrillic}/u, /^(ru|uk|be|bg|sr|mk|kk|ky|mn|tg)\b/], ['Greek', /\p{Script=Greek}/u, /^el\b/], ['Arabic', /\p{Script=Arabic}/u, /^(ar|fa|ur|ps)\b/], ['Hebrew', /\p{Script=Hebrew}/u, /^(he|iw|yi)\b/],
      ['Han or kana', /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/u, /^(zh|ja)\b/], ['Hangul', /\p{Script=Hangul}/u, /^ko\b/], ['Devanagari', /\p{Script=Devanagari}/u, /^(hi|mr|ne)\b/], ['Latin', /\p{Script=Latin}/u, null]]
    const share = scripts.map(([name, re, langs]) => ({ name, langs, n: letters.filter((c) => re.test(c)).length / letters.length })).sort((a, b) => b.n - a.n)
    const lang = document.documentElement.lang.toLowerCase(), top = share[0]
    if (lang && top.n > 0.6 && (top.langs ? !top.langs.test(lang) : scripts.some(([, , l]) => l && l.test(lang)) && letters.length > 200))
      K.add('WARN', 'lang-mismatch', 'The text is mostly ' + top.name + ' but <html lang="' + lang + '">', null, { fix: 'Set lang to the language of the text; screen readers and hyphenation depend on it.' })
    // leftovers of an English template in a localised interface
    if (top.name === 'Cyrillic') {
      const ui = /^(submit|cancel|search|learn more|read more|get started|sign (in|up|out)|log ?(in|out)|settings|home|close|back|next|previous|save|delete|edit|menu|loading|email|password|subscribe|send|contact( us)?|about( us)?|pricing|features|buy now|add to cart|view all|see all|show more|download|share|profile|dashboard|overview|try (it )?(for )?free)[.!…]*$/i
      const left = [...document.querySelectorAll('button,a,h1,h2,h3,h4,label,th,summary,[role=tab],input[type=submit]')].filter((e) => K.visible(e) && ui.test(K.name(e)))
      if (left.length) K.add('WARN', 'mixed-language', 'English interface words in a page that is not in English: ' + [...new Set(left.map((e) => '"' + K.name(e) + '"'))].slice(0, 5).join(', '), left, { key: 'english', fix: 'Translate them, or drop them if they came from a template.' })
    }
  }

  // ---------- sideways ----------
  A.sideways()

  // ---------- text that does not fit ----------
  for (const el of texts) {
    const cs = getComputedStyle(el), clipped = /hidden|clip/.test(cs.overflowX + cs.overflowY)
    if (cs.textOverflow === 'ellipsis' && clipped && cs.whiteSpace.startsWith('nowrap')) {
      if (el.scrollWidth > el.clientWidth + 1 && el.closest('h1,h2,h3,button,nav,label,th,[role=tab]')) K.add('WARN', 'truncated', 'Cut short with "…": "' + K.snip(el, 60) + '"', el, { fix: 'Let it wrap, shorten the wording or give it more room. Keep the ellipsis for long user data only.' })
      continue
    }
    if (!clipped || cs.webkitLineClamp !== 'none') continue
    if (el.clientHeight > 10 && (el.scrollWidth > el.clientWidth + 2 || el.scrollHeight > el.clientHeight + 3)) K.add('WARN', 'clipped-text', 'Text is cut off: "' + K.snip(el) + '"', el, { fix: 'Replace height with min-height and remove overflow: hidden from the text box.' })
  }
  const headings = new Set(), words = { n: 0 }
  for (const el of texts) {
    const cs = getComputedStyle(el), fs = parseFloat(cs.fontSize)
    if (K.decorative(el)) continue
    const own = [...el.childNodes].filter((n) => n.nodeType === 3 && n.textContent.trim())
    const breaks = cs.overflowWrap !== 'normal' || /break/.test(cs.wordBreak)
    if (breaks && cs.hyphens !== 'auto') for (const t of own) {
      if (K.rows(K.lines(t)) < 2) continue
      for (const m of t.textContent.matchAll(/[\p{Script=Latin}\p{Script=Cyrillic}]{4,30}/gu)) {
        if (words.n++ > 700) break
        const r = document.createRange(); r.setStart(t, m.index); r.setEnd(t, m.index + m[0].length)
        if (K.rows([...r.getClientRects()].filter((q) => q.width > 1)) > 1) { K.add('WARN', 'broken-word', 'The word "' + m[0] + '" is split across two lines', el, { fix: 'Give the column more room or a smaller size; use word-break: normal and keep overflow-wrap: anywhere for links and ids.' }); break }
      }
    }
    const title = el.closest('h1,h2,h3,[role=heading]')
    if (title || (fs >= 32 && !el.closest('p,li,blockquote') && el.textContent.trim().split(/\s+/).length <= 14)) headings.add(title || el)
  }
  for (const h of headings) {
    const cs = getComputedStyle(h), fs = parseFloat(cs.fontSize), lh = parseFloat(cs.lineHeight) || fs * 1.2
    if (h.querySelector('br') || K.rows(lines(h)) < 2) continue
    if (fs >= 30 && lh / fs >= 1.35) K.add('WARN', 'heading-leading', 'Line height ' + (lh / fs).toFixed(2) + ' on a ' + Math.round(fs) + 'px heading makes its lines fall apart', h, { fix: 'Set line-height to 1.05–1.15 on large headings.' })
    const last = []
    K.eachText((t) => { for (const m of t.textContent.matchAll(/\S+/g)) { const r = document.createRange(); r.setStart(t, m.index); r.setEnd(t, m.index + m[0].length); const q = r.getClientRects()[0]; if (q) last.push({ w: m[0], top: q.top, h: q.height }) } }, h)
    const bottom = Math.max(...last.map((w) => w.top)), alone = last.filter((w) => bottom - w.top < w.h * 0.5)
    if (last.length >= 5 && alone.length === 1 && alone[0].w.length <= 9) K.add('WARN', 'heading-orphan', '"' + alone[0].w + '" is alone on the last line of "' + K.snip(h, 44) + '"', h, { fix: 'Add text-wrap: balance to headings, or adjust the width.' })
  }

  // ---------- controls ----------
  const unnamed = [], small = { FAIL: [], WARN: [] }, zoomy = []
  // WCAG 2.5.8 lets a small target pass when nothing else is within a 24px circle around its centre
  const crowded = (el, r) => { const x = r.left + r.width / 2, y = r.top + r.height / 2; return controls.some((c) => { if (c === el || c.contains(el) || el.contains(c)) return false; const q = c.getBoundingClientRect(), dx = Math.max(q.left - x, 0, x - q.right), dy = Math.max(q.top - y, 0, y - q.bottom); return Math.hypot(dx, dy) < 12 }) }
  for (const el of controls) {
    const field = el.matches('input,select,textarea'), name = K.name(el)
    const labelled = field ? (el.labels?.length || el.getAttribute('aria-label') || el.getAttribute('aria-labelledby') || el.title || (el.matches('[type=submit],[type=button],[type=reset]') && el.value) || (el.matches('[type=image]') && el.alt)) : name
    if (!labelled) unnamed.push(el)
    if (!opts.mobile) continue
    const r = K.hitBox(el)
    const inline = el.tagName === 'A' && getComputedStyle(el).display === 'inline' && (el.parentElement?.textContent.trim().length || 0) > name.length + 10
    const boxed = el.matches('input[type=checkbox],input[type=radio]') && (el.closest('label') || el.labels?.length)
    if (!inline && !boxed && !el.matches('input[type=range]')) { const m = Math.min(r.width, r.height); if (m < 24 && crowded(el, r)) small.FAIL.push(el); else if (m < 40) small.WARN.push(el) }
    if (field && !el.matches('[type=checkbox],[type=radio],[type=range],[type=submit],[type=button],[type=color],[type=file]') && parseFloat(getComputedStyle(el).fontSize) < 16) zoomy.push(el)
  }
  const size = (el) => { const r = K.hitBox(el); return Math.round(r.width) + '×' + Math.round(r.height) }
  for (const lvl of ['FAIL', 'WARN']) if (small[lvl].length) K.add(lvl, 'target-size', small[lvl].length + ' tap target(s) ' + (lvl === 'FAIL' ? 'under 24px with another one right next to them: ' : 'under 40px: ') + small[lvl].slice(0, 4).map((e) => '"' + K.snip(e, 18) + '" ' + size(e)).join(', '), small[lvl], { key: lvl, fix: 'Grow the hit area to 44px with padding or a ::after { inset: -10px }; the visible part can stay small.' })
  if (zoomy.length) K.add('WARN', 'input-zoom', zoomy.length + ' field(s) use text under 16px, so iPhones zoom in on focus and stay zoomed', zoomy, { key: 'zoomy', fix: 'Set font-size: 16px on inputs, selects and textareas on phones.' })
  A.wrapped(); A.overlaps()

  const inside = 'a[href],button,label,summary,select,input,textarea,[role=button],[role=link],[role=tab],[role=option],[role=menuitem],[tabindex]'
  const pointer = all.filter((e) => getComputedStyle(e).cursor === 'pointer' && !(e.parentElement && getComputedStyle(e.parentElement).cursor === 'pointer') && K.visible(e) && !e.closest(inside) && !e.querySelector('a[href],button,input,select,[tabindex]') && e.getBoundingClientRect().width > 8)
  if (pointer.length) K.add('FAIL', 'click-only', pointer.length + ' element(s) look clickable but the keyboard cannot reach them: ' + pointer.slice(0, 3).map((e) => '"' + (K.snip(e, 24) || K.sel(e)) + '"').join(', '), pointer, { key: 'pointer', fix: 'Use <button> or <a href>. If only the cursor is wrong, remove cursor: pointer.' })
  const nested = [...document.querySelectorAll('a[href] button,a[href] a[href],button a[href],button button,a[href] input,button input')].filter(K.visible)
  if (nested.length) K.add('FAIL', 'nested-interactive', 'A control sits inside another control: "' + K.snip(nested[0], 28) + '"', nested, { key: 'nested', fix: 'Make them siblings; stretch the main link over the card with ::after { position: absolute; inset: 0 }.' })
  const byId = {}
  for (const e of document.querySelectorAll('[id]')) (byId[e.id] ||= []).push(e)
  const used = new Set([...document.querySelectorAll('[for],[aria-labelledby],[aria-describedby],[aria-controls],a[href^="#"]')].flatMap((e) => [e.getAttribute('for'), e.getAttribute('aria-labelledby'), e.getAttribute('aria-describedby'), e.getAttribute('aria-controls'), e.getAttribute('href')?.slice(1)]).filter(Boolean).flatMap((s) => s.split(/\s+/)))
  const dup = Object.entries(byId).filter(([id, els]) => els.length > 1 && used.has(id))
  if (dup.length) K.add('FAIL', 'duplicate-id', 'id="' + dup[0][0] + '" is used ' + dup[0][1].length + ' times, so its label or link points at the wrong element', dup[0][1], { fix: 'Make each id unique (useId in React).' })
  const jumps = [...document.querySelectorAll('a[href^="#"]')].filter((a) => a.getAttribute('href').length > 1 && !/^#[/!]/.test(a.getAttribute('href')))
  const lost = A.routes ? [] : jumps.filter((a) => { const id = decodeURIComponent(a.getAttribute('href').slice(1)); return id !== 'top' && !document.getElementById(id) && !document.getElementsByName(id).length })
  if (lost.length) K.add('WARN', 'missing-anchor', lost.length + ' link(s) jump to a section that does not exist: ' + [...new Set(lost.map((a) => a.getAttribute('href')))].slice(0, 5).join(', '), lost.filter(K.visible), { key: 'lost', fix: 'Add the missing id, or point the link at a real page.' })
  const dead = [...document.querySelectorAll('a[href="#"],a[href=""],a[href^="javascript:"]')].filter(K.visible)
  if (dead.length >= 3) K.add('INFO', 'dead-links', dead.length + ' links go nowhere (href="#")', dead, { key: 'dead', fix: 'Link them to real sections or pages, or remove them.' })

  // ---------- fields, icons, charts ----------
  for (const el of document.querySelectorAll('input,textarea')) {
    if (!K.visible(el) || el.matches('[type=checkbox],[type=radio],[type=range],[type=color],[type=file],[type=image],[disabled]')) continue
    const showing = !el.value && el.placeholder
    if (!showing && !el.value) continue
    el.scrollIntoView({ block: 'center', behavior: 'instant' })
    const r = el.getBoundingClientRect(), at = [[r.left + Math.min(20, r.width / 2), r.top + r.height / 2]]
    const ps = showing ? getComputedStyle(el, '::placeholder') : getComputedStyle(el)
    const colour = K.rgba(ps.color).slice(); if (showing) colour[3] *= parseFloat(ps.opacity)
    const c = K.ratioAt(el, at, 'rgba(' + colour.join(',') + ')'), need = K.need(parseFloat(ps.fontSize), parseInt(ps.fontWeight))
    if (c && !c.media && c.typical.ratio < need - 0.05) K.add(c.typical.ratio < 3 ? 'FAIL' : 'WARN', showing ? 'placeholder-contrast' : 'contrast', (showing ? 'Placeholder "' + el.placeholder.slice(0, 28) : 'Field text "' + el.value.slice(0, 28)) + '" is ' + c.typical.ratio.toFixed(2) + ':1, needs ' + need + ':1', el, { fix: K.advice(c.typical.fg, c.typical.bg, need, showing ? '::placeholder' : 'text') + (showing ? ' Set opacity: 1 too, Firefox fades it.' : '') })
  }
  for (const el of controls) {
    const svg = el.querySelector('svg')
    if (!svg || el.innerText?.trim() || !K.visible(svg) || K.off(el) || Math.max(svg.getBoundingClientRect().width, svg.getBoundingClientRect().height) > 40) continue   // bigger ones are logos or pictures
    const shape = [...svg.querySelectorAll('path,circle,rect,line,polyline,polygon,ellipse')].find((s) => { const c = getComputedStyle(s); return (c.stroke !== 'none' && parseFloat(c.strokeWidth) > 0) || c.fill !== 'none' })
    if (!shape) continue
    const c = getComputedStyle(shape), paint = c.stroke !== 'none' ? c.stroke : c.fill
    if (/url/.test(paint)) continue
    el.scrollIntoView({ block: 'center', behavior: 'instant' })
    const r = svg.getBoundingClientRect(), b = K.ratioAt(el, [[r.left + r.width / 2, r.top + r.height / 2]], paint)
    if (b && !b.media && b.typical.ratio < 2.95) K.add(b.typical.ratio < 2 ? 'FAIL' : 'WARN', 'icon-contrast', 'Icon of "' + K.snip(el, 24) + '" is ' + b.typical.ratio.toFixed(2) + ':1 against its button, needs 3:1', el, { key: K.hex(b.typical.fg) + K.hex(b.typical.bg), fix: K.advice(b.typical.fg, b.typical.bg, 3, 'icon') })
  }
  const charts = new Map()
  for (const t of document.querySelectorAll('svg text')) {
    if (!t.textContent.trim() || t.closest('[aria-hidden=true],[inert]') || !K.visible(t.ownerSVGElement)) continue
    const m = t.getScreenCTM(), cs = getComputedStyle(t), px = parseFloat(cs.fontSize) * Math.hypot(m?.a ?? 1, m?.b ?? 0), svg = t.ownerSVGElement
    if (!charts.has(svg)) charts.set(svg, { min: 99, n: 0, faint: null })
    const c = charts.get(svg)
    if (px < 9.5) { c.n++; c.min = Math.min(c.min, px) }
    if (!c.faint && cs.fill !== 'none' && !/url/.test(cs.fill)) {
      t.scrollIntoView({ block: 'center', behavior: 'instant' })
      const r = t.getBoundingClientRect(), k = K.ratioAt(t, [[r.left + r.width / 2, r.top + r.height / 2]], cs.fill), need = K.need(px, parseInt(cs.fontWeight))
      if (k && !k.media && k.typical.ratio < need - 0.05) c.faint = { ...k.typical, need, txt: t.textContent.trim() }
    }
  }
  for (const [svg, c] of charts) {
    if (c.n) K.add('WARN', 'svg-text', c.n + ' chart label(s) shrink to ' + c.min.toFixed(1) + 'px with the drawing', svg, { fix: 'Draw labels as HTML next to the chart, or use a taller viewBox on narrow screens so the text stays at 11px or more.' })
    if (c.faint) K.add('FAIL', 'contrast', 'Chart label "' + c.faint.txt.slice(0, 20) + '" is ' + c.faint.ratio.toFixed(2) + ':1, needs ' + c.faint.need + ':1', svg, { key: 'svg' + K.hex(c.faint.fg), fix: K.advice(c.faint.fg, c.faint.bg, c.faint.need, 'label') })
  }
  K.home()

  // ---------- type ----------
  const sizes = Object.entries(stats.sizes).map(([s, n]) => [+s, n]).sort((a, b) => b[1] - a[1])
  const body = sizes[0]?.[0] || 16
  const usedSizes = sizes.filter(([, n]) => n / stats.chars > 0.004).map(([s]) => s).sort((a, b) => a - b)
  const biggest = Math.max(...[...texts].filter((e) => e.getBoundingClientRect().top < vh * 1.1).map((e) => parseFloat(getComputedStyle(e).fontSize)), body)
  const families = Object.entries(stats.families).filter(([, n]) => n / stats.chars > 0.01)
  const weights = Object.keys(stats.weights).filter((w) => stats.weights[w] / stats.chars > 0.01)
  if (families.length > 3) K.add('WARN', 'families', families.length + ' font families in use (' + families.map((f) => f[0]).join(', ') + ')', null, { fix: 'Keep one family, or two with clear roles.' })
  if (usedSizes.length > 11) K.add('WARN', 'scale', usedSizes.length + ' different text sizes (' + usedSizes.join(', ') + 'px)', null, { key: 'scale', fix: 'Round them to a scale of 5–7 steps.' })
  if (weights.length > 5) K.add('WARN', 'weights', weights.length + ' font weights in use (' + weights.join(', ') + ')', null, { key: 'weights', fix: 'Two or three weights read calmer.' })
  if (opts.mobile && body < 15) K.add('WARN', 'body-size', 'Most text is ' + body + 'px on a phone', null, { fix: 'Use 15–17px for running text on phones.' })
  for (const el of texts) {
    if (!el.matches('p,li,dd,blockquote')) continue
    const cs = getComputedStyle(el), fs = parseFloat(cs.fontSize), lh = parseFloat(cs.lineHeight) || fs * 1.2, n = el.textContent.trim().length
    if (n < 60) continue
    const rows = K.rows(lines(el))
    if (fs < 12 && fs >= 10.9) K.add('WARN', 'tiny-text', fs + 'px paragraph text is hard to read', el, { fix: 'Use at least 14px for sentences.' })
    if (rows >= 2 && n / rows > 95) K.add('WARN', 'measure', 'About ' + Math.round(n / rows) + ' characters per line', el, { fix: 'max-width: 65ch.' })
    if (rows >= 2 && lh / fs < (fs >= 24 ? 1.15 : fs >= 20 ? 1.22 : 1.3)) K.add('WARN', 'leading', 'Line height ' + (lh / fs).toFixed(2) + ' on running text', el, { fix: 'Use 1.4–1.6.' })
    if (rows >= 4 && n > 140 && cs.textAlign === 'center') K.add('WARN', 'centered-text', rows + ' centred lines: every line starts somewhere else', el, { fix: 'Left-align anything longer than three lines, or cut the copy.' })
  }
  for (const [f] of families) {
    const faces = [...document.fonts].filter((ff) => ff.family.replace(/["']/g, '') === f)
    if (faces.length && faces.every((ff) => ff.status !== 'loaded')) K.add('WARN', 'font-not-loaded', '"' + f + '" is declared but never loaded, so a fallback font is showing', null, { key: f, fix: 'Check the font URL and that the requested subset covers the language of the page.' })
  }
  for (const e of document.querySelectorAll('[class*=material-icons],[class*=material-symbols]')) if (K.visible(e) && /^[a-z_]{3,}$/.test(e.textContent.trim()) && e.getBoundingClientRect().width > parseFloat(getComputedStyle(e).fontSize) * 1.6) { K.add('FAIL', 'icon-font', 'The icon font did not load, so people read "' + e.textContent.trim() + '" instead of an icon', e, { fix: 'Use inline SVG icons, or load the icon font.' }); break }

  // ---------- colour, imagery ----------
  for (const el of all) {
    const r = el.getBoundingClientRect()
    if (r.width * r.height < 400 || !K.visible(el)) continue
    const cs = getComputedStyle(el), area = Math.min(r.width, vw) * Math.min(r.height, vh), bg = K.rgba(cs.backgroundColor)
    if (bg[3] > 0.3 && K.chroma(bg) > 0.25) stats.colours.push({ h: K.hue(bg), w: area })
    if (cs.backgroundImage.includes('gradient')) {
      const stops = K.stops(cs.backgroundImage).filter((s) => s[3] > 0.3 && K.chroma(s) > 0.25)
      stops.forEach((s) => stats.colours.push({ h: K.hue(s), w: area / stops.length }))
      const hs = stops.map(K.hue)
      if (hs.some((h) => h >= 255 && h <= 300) && hs.some((h) => (h >= 200 && h < 255) || h > 300) && area > vw * vh * 0.2) K.add('WARN', 'tell-gradient', 'Large blue-to-purple gradient: the most recognisable generated-site background', el, { fix: "Use the direction's own canvas and one accent object." })
      if (/text/.test(cs.webkitBackgroundClip || cs.backgroundClip || '') && !K.decorative(el)) K.add('WARN', 'tell-gradient-text', 'Gradient-filled text: "' + K.snip(el) + '"', el, { fix: 'One solid ink; make the contrast with size and weight.' })
    }
  }
  const totalW = stats.colours.reduce((s, c) => s + c.w, 0), bins = {}
  for (const c of stats.colours) { const b = Math.round(c.h / 30) % 12; bins[b] = (bins[b] || 0) + c.w }
  const hues = Object.values(bins).filter((w) => w / totalW > 0.06).length
  if (hues > 3) K.add('WARN', 'accents', hues + ' saturated hue families compete', null, { key: 'accents', fix: 'Keep one accent. Pastel Tiles and Color Pop may use tints, not more accents.' })
  let mediaArea = 0, photoArea = 0
  // with srcset the browser reports a size corrected for density; ask the file itself
  const real = new Map()
  await Promise.race([K.sleep(1500), Promise.all([...document.images].filter((i) => i.naturalWidth && (i.srcset || i.closest('picture')) && K.visible(i)).slice(0, 40).map(async (i) => { const p = new Image(); p.src = i.currentSrc; try { await p.decode(); real.set(i, p.naturalWidth) } catch {} }))])
  for (const el of all) {
    if (!/^(IMG|VIDEO|CANVAS|PICTURE|svg)$/.test(el.tagName) || !K.visible(el)) continue
    const r = el.getBoundingClientRect()
    const seen = Math.max(0, Math.min(r.right, vw) - Math.max(r.left, 0)) * Math.max(0, Math.min(r.bottom, vh) - Math.max(r.top, 0))
    mediaArea += seen; if (/^(IMG|VIDEO)$/.test(el.tagName)) photoArea += seen
    if (el.tagName !== 'IMG') continue
    const cs = getComputedStyle(el), src = el.currentSrc || el.src
    if (!el.hasAttribute('alt')) K.add('FAIL', 'img-alt', 'Image has no alt attribute', el, { fix: 'Describe it, or use alt="" if it is decoration.' })
    else if (/^(image|photo|picture|img|icon|logo|изображение|картинка|фото)\s*\d*$|\.(png|jpe?g|webp|svg)$/i.test(el.alt)) K.add('WARN', 'img-alt', 'alt="' + el.alt.slice(0, 30) + '" says nothing', el, { fix: 'Say what the picture shows.' })
    if (/(via\.placeholder|placehold\.(co|it|jp)|placekitten|dummyimage|picsum\.photos|loremflickr)/.test(src)) K.add('WARN', 'placeholder-image', 'Placeholder image service: ' + new URL(src).host, el, { fix: 'Use a real photo, a render or an illustration made for the product.' })
    if (el.complete && !el.naturalWidth) K.add('FAIL', 'img-broken', 'Image failed to load: ' + src.slice(0, 90), el, { fix: 'Fix the path or replace the file.' })
    else if (el.naturalWidth && !/\.svg|image\/svg/.test(src)) {
      const pixels = real.get(el) || (el.srcset || el.closest('picture') ? 1e9 : el.naturalWidth)
      if (r.width * devicePixelRatio > pixels * 1.3 && r.width > 40) K.add('WARN', 'img-soft', 'Image shown at ' + Math.round(r.width * devicePixelRatio) + 'px from a ' + pixels + 'px file, it will look soft', el, { fix: 'Export it larger or show it smaller.' })
      const w = el.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight), h = el.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom), off = (w / h) / (el.naturalWidth / el.naturalHeight)
      if (cs.objectFit === 'fill' && w > 32 && h > 0 && (off > 1.05 || off < 0.95)) K.add('WARN', 'img-stretched', 'Image is stretched ' + Math.round((off > 1 ? off - 1 : 1 / off - 1) * 100) + '% ' + (off > 1 ? 'wider' : 'taller') + ' than the photo', el, { fix: 'object-fit: cover, or set only one of width and height.' })
    }
  }
  const mediaShare = mediaArea / (vw * vh)
  // a photo or a film can lead instead of a headline, and so can a scene that draws the headline itself
  const inView = (e) => { const r = e.getBoundingClientRect(); return K.visible(e) && r.top < vh && r.width > 40 }
  const led = photoArea / (vw * vh) >= 0.2 || (mediaShare >= 0.2 && document.querySelector('canvas') && ![...document.querySelectorAll('h1')].some(inView))
  if (stats.chars && body < 24 && !led && biggest / body < 2) K.add('WARN', 'hierarchy', 'Largest text in the first view is ' + Math.round(biggest) + 'px, only ' + (biggest / body).toFixed(1) + '× the ' + body + 'px body', null, { key: 'hierarchy', fix: 'Give the one thing that leads (headline or key number) about 3× the body size.' })
  if (mediaShare < 0.08) K.add('INFO', 'no-imagery', 'First view is ' + Math.round(mediaShare * 100) + '% imagery (CSS-drawn visuals do not count here)', null, { key: 'imagery', fix: 'A photo, 3D or device mockup usually lifts it.' })

  // ---------- structure and copy ----------
  const h1 = [...document.querySelectorAll('h1')].filter((h) => !K.decorative(h)).length
  if (h1 !== 1) K.add('WARN', 'h1', h1 + ' h1 elements', null, { fix: 'Use exactly one.' })
  let lastH = 0
  for (const h of document.querySelectorAll('h1,h2,h3,h4,h5,h6')) { if (!K.visible(h) || K.decorative(h)) continue; const l = +h.tagName[1]; if (lastH && l > lastH + 1) { K.add('WARN', 'heading-skip', 'h' + lastH + ' is followed by h' + l, h, { fix: 'Use h' + (lastH + 1) + ' and set its size in CSS.' }); break } lastH = l }
  if (!document.documentElement.lang) K.add('WARN', 'lang', '<html> has no lang attribute', null, { fix: 'Add the language of the page.' })
  if (!document.querySelector('main,[role=main]')) K.add('WARN', 'landmark', 'No <main> landmark', null, { fix: 'Wrap the page content in <main>.' })
  if (/lorem ipsum|dolor sit amet|рыба-?текст/i.test(bodyText)) K.add('FAIL', 'lorem', 'Lorem ipsum left in the page', null, { fix: "Write the product's own copy." })
  const fakes = bodyText.match(/\b(John Doe|Jane Doe|Acme( Inc| Corp)?|Foo Bar|example@example\.com|123 Main St)\b|(?<!\p{L})(Иван(ов)? Иван(ов)?|ООО «?Ромашка»?|Вася Пупкин)(?!\p{L})/giu)
  if (fakes) K.add('WARN', 'fake-content', 'Placeholder names: ' + [...new Set(fakes)].slice(0, 4).join(', '), null, { fix: 'Use specific, plausible names, places and times.' })
  const filler = [], broken = []
  K.eachText((t, el, txt) => {
    if (el.closest('code,pre,kbd,samp,[contenteditable]') || !K.visible(el)) return
    if (/^((card|section|page|feature|item) (title|heading|name)|(your|some|add|insert) (text|title|description|content)( goes)?( here)?\.?|your .{3,20} (goes|here)( here)?\.?|(short |brief )?description( goes)? here\.?|subtitle|placeholder( text)?|todo:?.*|fixme.*|tbd|xxx+|заголовок( карточки| раздела)?|подзаголовок|(ваш )?текст( здесь)?|описание( здесь)?|название)$/i.test(txt)) filler.push(el)
    if (/(^|[\s$€£₽:(])(undefined|NaN)(?=$|[\s.,!?:;)%₽€$])/.test(txt) && txt.length < 90 || /\[object \w+\]|\{\{\s*[\w.]+\s*\}\}|\$\{[\w.]+\}|Invalid Date/.test(txt) || /^null$|[$€£₽]\s?null\b/.test(txt)) broken.push({ el, txt })
  })
  if (filler.length) K.add('FAIL', 'placeholder-text', 'Template text left in the page: ' + [...new Set(filler.map((e) => '"' + K.snip(e, 28) + '"'))].slice(0, 4).join(', '), filler, { key: 'filler', fix: "Replace it with the product's own words, or remove the block." })
  if (broken.length) K.add('FAIL', 'broken-value', 'A value failed to render: ' + broken.slice(0, 3).map((b) => '"' + b.txt.slice(0, 40) + '"').join(', '), broken.map((b) => b.el), { key: 'broken', fix: 'Guard the missing data and show an empty or loading state instead.' })
  const years = [...bodyText.matchAll(/(?:©|\(c\)|copyright)[^\n]{0,30}?((?:19|20)\d\d)(?:\s*[–-]\s*((?:19|20)\d\d))?/gi)].map((m) => Math.max(+m[1], +(m[2] || 0)))
  if (years.length && Math.max(...years) < new Date().getFullYear()) K.add('WARN', 'stale-year', 'The footer says © ' + Math.max(...years), null, { fix: 'Use the current year, or drop it.' })
  const hype = bodyText.match(/\b(revolutioni[sz]e|seamless(ly)?|supercharge|unleash|elevate your|empower(s|ing)?|cutting[- ]edge|game[- ]changer|next[- ]level|effortless(ly)?|unlock the power)\b|(?<!\p{L})(революционн\p{L}*|инновационн\p{L}*|бесшовн\p{L}*|раскройте потенциал|на новый уровень|передов\p{L}* технолог\p{L}*|индивидуальн\p{L}* подход\p{L}*)/giu)
  if (hype && hype.length >= 2) K.add('WARN', 'tell-copy', 'Generic marketing words: ' + [...new Set(hype.map((h) => h.toLowerCase()))].slice(0, 5).join(', '), null, { fix: 'Say what it does, with a number, a time or a name.' })
  const ctas = [...document.querySelectorAll('a,button')].filter((e) => /^(get started|learn more|sign up now|try (it )?for free|начать( сейчас)?|узнать больше|подробнее|попробовать( бесплатно)?)$/i.test(K.name(e)) && K.visible(e))
  if (ctas.length >= 3) K.add('WARN', 'tell-cta', ctas.length + ' buttons say "' + K.snip(ctas[0]) + '"', ctas, { key: 'ctas', fix: 'Say what each one does: "Book a crossing", "See Saturday times".' })
  const emoji = [...document.querySelectorAll('button,a,h1,h2,h3,[role=button]')].filter((e) => /\p{Emoji_Presentation}|\p{Extended_Pictographic}\u{FE0F}/u.test(e.textContent) && K.visible(e))
  if (emoji.length) K.add('WARN', 'tell-emoji', 'Emoji used as an icon: "' + K.snip(emoji[0]) + '"', emoji, { key: 'emoji', fix: 'Use one SVG icon set, or no icon.' })
  // three or four identical icon + heading + paragraph cards in one row
  for (const p of all) {
    const kids = [...p.children].filter(K.visible)
    if (kids.length < 3 || kids.length > 4 || new Set(kids.map((k) => K.sig(k) + [...k.children].map((c) => c.tagName).join())).size !== 1) continue
    const rs = kids.map((k) => k.getBoundingClientRect()), like = (key, tol) => rs.every((r) => Math.abs(r[key] - rs[0][key]) <= tol)
    if (rs[0].width > 160 && like('top', 4) && like('width', rs[0].width * 0.05) && like('height', rs[0].height * 0.15) && kids.every((k) => k.querySelector('svg,img,i,[class*=icon]') && k.querySelector('h2,h3,h4,strong,b') && k.querySelector('p'))) { K.add('WARN', 'tell-card-row', kids.length + ' identical icon-heading-text cards in a row', p, { fix: 'Vary size, colour or content: one large card, a ledger, or a 7/5 split.' }); break }
  }
  let onGrid = 0, spacing = 0
  for (const el of all) {
    if (!K.visible(el)) continue
    const cs = getComputedStyle(el)
    for (const p of ['paddingTop', 'paddingLeft', 'marginTop', 'marginBottom', 'rowGap', 'columnGap']) { const v = parseFloat(cs[p]); if (!v || v < 3) continue; spacing++; if (Math.abs(v / 4 - Math.round(v / 4)) * 4 < 0.6 || (v < 12 && Math.abs(v / 2 - Math.round(v / 2)) * 2 < 0.3)) onGrid++ }
  }
  if (spacing > 30 && onGrid / spacing < 0.6) K.add('INFO', 'grid', Math.round(100 * onGrid / spacing) + '% of spacing values sit on a 4px grid', null, { key: 'grid', fix: 'Round them to 4, 8, 12, 16, 24, 40, 80.' })
  if (stats.upper >= 8) K.add('WARN', 'tell-uppercase-labels', stats.upper + ' short uppercase labels' + (stats.mono >= 4 ? ' (many in monospace)' : ''), null, { key: 'upper', fix: 'Sentence case for most of them.' })
  if (families.length === 1 && /^(Inter|Roboto|Arial|Helvetica|system-ui|-apple-system|Segoe UI)$/i.test(families[0][0])) K.add('INFO', 'default-font', 'Only ' + families[0][0] + ' is used', null, { fix: 'A display face for headlines would add character.' })

  // ---------- motion ----------
  const anims = document.getAnimations()
  const loops = anims.filter((a) => a.effect?.getTiming().iterations === Infinity && a.effect.target && a.effect.target.getBoundingClientRect().width > 40 && K.visible(a.effect.target))
  if (loops.length) K.add('WARN', 'loop', loops.length + ' animation(s) loop forever', loops.map((a) => a.effect.target), { key: 'loops', fix: 'Let motion settle once; keep loops for real progress.' })
  let rmRule = false, dark = false
  const scan = (rules) => { for (const r of rules) { if (r.conditionText && /prefers-reduced-motion/.test(r.conditionText)) rmRule = true; if (r.conditionText && /prefers-color-scheme/.test(r.conditionText)) dark = true; if (r.cssRules) scan(r.cssRules) } }
  for (const s of document.styleSheets) { try { scan(s.cssRules) } catch {} }
  if ((A.motion > 0 || anims.length) && !rmRule && !A.rmQuery) K.add('WARN', 'reduced-motion', 'The page animates but never checks prefers-reduced-motion', null, { key: 'rule', fix: '@media (prefers-reduced-motion: reduce) { animation: none; transition: none } and show final states.' })
  const slow = all.filter((e) => e.matches('a,button,[role=button]') && Math.max(...getComputedStyle(e).transitionDuration.split(',').map(parseFloat)) > 0.8)
  if (slow.length) K.add('WARN', 'slow-feedback', 'Hover or press feedback takes longer than 800ms', slow, { key: 'slow', fix: '120–200ms.' })
  if (A.cls > 0.1) K.add(A.cls > 0.25 ? 'FAIL' : 'WARN', 'layout-shift', 'The layout jumps while loading (CLS ' + A.cls.toFixed(2) + ')', null, { fix: 'Reserve space: width and height or aspect-ratio on images, size-adjust on fonts.' })

  // ---------- what this audit cannot see into ----------
  const frames = [...document.querySelectorAll('iframe')].filter((f) => { const r = f.getBoundingClientRect(); return K.visible(f) && r.width * r.height > vw * vh * 0.15 }), shadows = all.filter((e) => e.shadowRoot && (e.shadowRoot.textContent || '').trim().length > 20)
  if (frames.length || shadows.length) K.add('INFO', 'unmeasured', [frames.length && frames.length + ' iframe(s)', shadows.length && shadows.length + ' web component(s)'].filter(Boolean).join(' and ') + ' were not measured inside', [...frames, ...shadows], { fix: 'Open the frame address on its own, and check the components by eye.' })

  return {
    unnamed: unnamed.map(K.ref),
    supportsDark: dark || A.darkQuery || /light.*dark|dark.*light/.test(getComputedStyle(document.documentElement).colorScheme),
    stats: { bodyPx: body, sizes: usedSizes, families: families.map((f) => f[0]), weights, biggestPx: Math.round(biggest), hues, mediaShare: +mediaShare.toFixed(2),
      contrastChecked: stats.contrastChecked, textOverMedia: stats.overMedia, focusables: controls.length, lcpMs: Math.round(A.lcp || 0), cls: +(A.cls || 0).toFixed(3), docHeight: K.docH() },
  }
}
