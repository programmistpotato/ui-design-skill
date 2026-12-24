// Every rule the rendered audit can report: its category, and the line of the ten-point critique it caps
// (references/critique.md). A soft cap drops by one more point when two or more rules hit the same line.
export const CATS = ['Focus', 'Type', 'Colour', 'Space', 'Imagery', 'Detail', 'States', 'Motion', 'Distinct', 'Accessibility', 'Robustness']
const hard = (cat, line, max) => ({ cat, line, max }), soft = (cat, line, max) => ({ cat, line, max, soft: true })
export const RULES = {
  // the page as a whole
  'blank-page': hard('Robustness', 'Detail', 1), 'console-error': hard('Robustness', 'Detail', 2), 'request-failed': hard('Robustness', 'Detail', 2), 'layout-shift': soft('Robustness', 'Space', 4),
  'viewport-meta': hard('Robustness', 'Space', 2), 'no-scroll': hard('Robustness', 'States', 1), 'zoom-disabled': hard('Accessibility', 'States', 3), unmeasured: { cat: 'Robustness' },
  // reading
  contrast: hard('Accessibility', 'Colour', 3), 'dark-contrast': hard('Accessibility', 'Colour', 3), 'hover-contrast': hard('Accessibility', 'Colour', 3), 'placeholder-contrast': hard('Accessibility', 'Colour', 3), 'icon-contrast': hard('Accessibility', 'Colour', 3),
  'covered-text': hard('Robustness', 'Space', 2), 'hidden-content': hard('Robustness', 'Motion', 2), 'clipped-text': hard('Robustness', 'Space', 3), 'text-spill': hard('Robustness', 'Space', 3), 'text-collision': hard('Robustness', 'Space', 3), 'text-spacing': soft('Accessibility', 'Space', 4),
  'tiny-text': soft('Type', 'Type', 4), 'svg-text': soft('Type', 'Type', 4), truncated: soft('Type', 'Type', 4), 'wrapped-label': soft('Type', 'Type', 4), 'broken-word': soft('Type', 'Type', 4), 'heading-orphan': soft('Type', 'Type', 4), 'heading-leading': soft('Type', 'Type', 4), 'centered-text': soft('Type', 'Type', 4),
  families: soft('Type', 'Type', 4), scale: soft('Type', 'Type', 4), weights: soft('Type', 'Type', 4), measure: soft('Type', 'Type', 4), leading: soft('Type', 'Type', 4), 'body-size': soft('Type', 'Type', 4), hierarchy: hard('Type', 'Hierarchy', 3),
  'font-not-loaded': hard('Type', 'Type', 3), 'font-fallback': hard('Type', 'Type', 3), 'icon-font': hard('Robustness', 'Detail', 2),
  // space
  overflow: hard('Robustness', 'Space', 2), 'cut-off': hard('Robustness', 'Space', 2), 'fixed-covers': hard('Robustness', 'Space', 2), 'fixed-tall': hard('Robustness', 'Space', 3), 'anchor-hidden': soft('Space', 'Space', 4), 'empty-band': hard('Space', 'Space', 3),
  'edge-drift': soft('Space', 'Space', 4), 'edge-tight': soft('Space', 'Space', 4), 'uneven-gaps': soft('Space', 'Space', 4), 'uneven-row': soft('Space', 'Space', 4), 'ragged-actions': soft('Space', 'Space', 4), 'uneven-controls': soft('Space', 'Space', 4), 'uneven-baseline': soft('Space', 'Space', 4), 'tight-padding': soft('Space', 'Space', 4), 'off-center': soft('Space', 'Space', 4), radii: soft('Space', 'Space', 4), 'radius-nesting': { cat: 'Space' }, grid: { cat: 'Space' },
  // focus and colour
  'competing-actions': hard('Focus', 'Focus', 3), 'no-action': { cat: 'Focus' }, accents: hard('Colour', 'Colour', 3),
  // controls and states
  'dead-control': hard('States', 'States', 3), 'empty-tab': hard('States', 'States', 3), 'click-error': hard('States', 'States', 2), 'click-only': hard('States', 'States', 2), 'covered-control': hard('States', 'States', 2), 'control-overlap': hard('States', 'States', 3), 'nav-lost': hard('States', 'States', 3), 'native-dialog': soft('States', 'States', 4),
  'no-hover': soft('States', 'States', 4), 'disabled-look': soft('States', 'States', 4), 'hover-only': hard('States', 'States', 3), 'focus-visible': hard('States', 'States', 2), 'focus-covered': hard('States', 'States', 3), 'hidden-focus': hard('States', 'States', 3), keyboard: hard('States', 'States', 2),
  'popup-cut': hard('States', 'States', 3), 'popup-escape': hard('States', 'States', 3), 'popup-focus': soft('States', 'States', 4), 'form-silent': hard('States', 'States', 3), 'form-accepts-empty': hard('States', 'States', 3), 'input-zoom': soft('States', 'States', 4),
  'no-name': hard('Accessibility', 'States', 2), 'target-size': soft('Accessibility', 'States', 4), 'nested-interactive': hard('Accessibility', 'States', 3), 'duplicate-id': hard('Accessibility', 'States', 3),
  // imagery
  'img-alt': { cat: 'Accessibility' }, 'img-broken': hard('Imagery', 'Imagery', 2), 'img-soft': soft('Imagery', 'Imagery', 4), 'img-stretched': hard('Imagery', 'Imagery', 3), 'placeholder-image': hard('Imagery', 'Imagery', 2), 'no-imagery': hard('Imagery', 'Imagery', 3),
  // content
  lorem: hard('Detail', 'Detail', 2), 'placeholder-text': hard('Detail', 'Detail', 2), 'broken-value': hard('Detail', 'Detail', 2), 'fake-content': hard('Detail', 'Detail', 2), 'tell-cta': hard('Detail', 'Detail', 2), 'page-title': soft('Detail', 'Detail', 4), 'missing-anchor': soft('Detail', 'Detail', 4), 'dead-links': { cat: 'Detail' }, 'stale-year': soft('Detail', 'Detail', 4), 'mixed-language': hard('Detail', 'Detail', 3),
  // structure
  h1: { cat: 'Accessibility' }, 'heading-skip': { cat: 'Accessibility' }, lang: { cat: 'Accessibility' }, 'lang-mismatch': { cat: 'Accessibility' }, landmark: { cat: 'Accessibility' },
  // motion
  loop: hard('Motion', 'Motion', 3), 'reduced-motion': hard('Motion', 'Motion', 3), 'slow-feedback': soft('Motion', 'Motion', 4),
  // template tells
  'tell-gradient': soft('Distinct', 'Distinct', 3), 'tell-gradient-text': soft('Distinct', 'Distinct', 3), 'tell-card-row': soft('Distinct', 'Distinct', 3), 'tell-uppercase-labels': soft('Distinct', 'Distinct', 3), 'tell-emoji': soft('Distinct', 'Distinct', 3), 'tell-copy': soft('Distinct', 'Distinct', 3), 'default-font': { cat: 'Distinct' },
}

const ORDER = { FAIL: 0, WARN: 1, INFO: 2 }
const OWN_LINE = /error|failed|popup|covered|covers|form-|reduced|hidden|target-size|-contrast/   // each of these needs its own fix
export const id = (f) => f.rule + '|' + (f.key ?? f.where ?? f.msg)

// One entry per problem, whichever views it shows up in.
export function merge(list) {
  const out = []
  // a loop that was seen running says more than a missing media query
  const has = (rule, key) => list.some((f) => f.rule === rule && f.key === key), drop = (rule, key) => { list = list.filter((f) => !(f.rule === rule && f.key === key)) }
  if (has('reduced-motion', 'loops')) drop('reduced-motion', 'rule')
  if (has('hidden-content', 'stuck')) drop('hidden-content', 'calm')
  for (const f of list) {
    const same = out.find((m) => id(m) === id(f))
    if (!same) { out.push({ ...f, cat: RULES[f.rule]?.cat || 'Robustness', views: [f.view], at: { [f.view]: f.refs || [] } }); continue }
    if (!same.views.includes(f.view)) same.views.push(f.view)
    same.at[f.view] = [...(same.at[f.view] || []), ...(f.refs || [])]
    if (ORDER[f.level] < ORDER[same.level]) Object.assign(same, { level: f.level, msg: f.msg, fix: f.fix })
    same.count = Math.max(same.count || 0, f.count || 0)
  }
  out.sort((a, b) => ORDER[a.level] - ORDER[b.level] || CATS.indexOf(a.cat) - CATS.indexOf(b.cat))
  // the same slip in ten places is one line to read and one habit to fix; colour pairs stay apart, up to nine
  const lines = []
  for (const f of out) {
    const kin = lines.filter((l) => l.level === f.level && l.rule === f.rule), colour = /^(dark-)?contrast$/.test(f.rule)
    const host = colour ? (kin.length >= 9 ? kin[8] : null) : OWN_LINE.test(f.rule) ? null : kin[0]
    if (!host) { lines.push({ ...f, places: 1 }); continue }
    host.places++; host.count = (host.count || 1) + (f.count || 1)
    for (const v of f.views) { if (!host.views.includes(v)) host.views.push(v); host.at[v] = [...(host.at[v] || []), ...(f.at[v] || [])] }
  }
  for (const f of lines) if (f.places > 1) f.msg += ' (and ' + (f.places - 1) + ' more like it)'
  lines.forEach((f, i) => { f.n = i + 1 })
  return lines
}

export function score(findings) {
  return Object.fromEntries(CATS.map((c) => {
    const fs = findings.filter((f) => f.cat === c), rules = (lvl) => new Set(fs.filter((f) => f.level === lvl).map((f) => f.rule)).size
    const fails = fs.filter((f) => f.level === 'FAIL').length
    return [c, Math.max(1, 5 - Math.min(3, fails) - Math.min(2, Math.ceil(rules('WARN') / 2)))]
  }))
}

export function caps(findings) {
  const lines = {}
  for (const f of findings) {
    const r = RULES[f.rule]
    if (!r?.line || (f.level === 'INFO' && f.rule !== 'no-imagery')) continue
    const l = (lines[r.line] ||= { max: 5, soft: new Set(), why: new Set() })
    l.max = Math.min(l.max, r.max); l.why.add(f.rule); if (r.soft) l.soft.add(f.rule)
  }
  for (const l of Object.values(lines)) if (l.soft.size > 1) l.max = Math.min(l.max, Math.min(...[...l.soft].map((x) => RULES[x].max)) - 1)
  return lines
}

const viewsText = (views) => {
  const named = views.filter((v) => !/^\d+$/.test(v)).map((v) => (v === 'mobile' ? 'phone' : v)), widths = views.filter((v) => /^\d+$/.test(v)).map(Number).sort((a, b) => a - b)
  return [...named, widths.length && (widths.length > 1 ? widths[0] + '–' + widths.at(-1) + 'px wide' : widths[0] + 'px wide')].filter(Boolean).join(', ')
}

export function markdown({ target, findings, scores, stats, checked, files, baseline }) {
  const n = (l) => findings.filter((f) => f.level === l).length, L = []
  const line = caps(findings)
  L.push('# UI audit: ' + (n('FAIL') ? 'NOT DONE, ' + n('FAIL') + ' to fix' : n('WARN') ? 'no failures, ' + n('WARN') + ' to weigh' : 'clean'), '', target + '  ', n('FAIL') + ' fail · ' + n('WARN') + ' warn · ' + n('INFO') + ' info  ', 'Checked: ' + checked.join(', '), '')
  L.push('| Measured | ' + CATS.join(' | ') + ' |', '| :-- |' + CATS.map(() => ' :-: |').join(''), '| Score | ' + CATS.map((c) => scores[c]).join(' | ') + ' |')
  if (baseline?.scores) L.push('| Before | ' + CATS.map((c) => { const was = baseline.scores[c], d = scores[c] - (was ?? scores[c]); return (was ?? '–') + (d ? ' (' + (d > 0 ? '+' : '') + d + ')' : '') }).join(' | ') + ' |')
  const capped = Object.entries(line).filter(([, l]) => l.max < 5).sort((a, b) => a[1].max - b[1].max)
  L.push('', 'Scores are floors from measurements. ' + (capped.length ? 'Caps for the critique: ' + capped.map(([k, l]) => k + ' ≤ ' + l.max + ' (' + [...l.why].slice(0, 3).join(', ') + (l.why.size > 3 ? ', …' : '') + ')').join(' · ') : 'No caps for the critique.'), '')
  for (const [lvl, head] of [['FAIL', 'FAIL: fix every one'], ['WARN', 'WARN: fix, or say why it stays'], ['INFO', 'INFO']]) {
    const fs = findings.filter((f) => f.level === lvl)
    if (!fs.length) continue
    L.push('## ' + head, '')
    for (const f of fs) L.push(f.n + '. **' + f.rule + '** (' + viewsText(f.views) + ') ' + f.msg + (f.where ? '  \n   ' + String.fromCharCode(96) + f.where + String.fromCharCode(96) + (f.count > 1 ? ' ×' + f.count : '') : '') + (f.fix ? '  \n   Fix: ' + f.fix : ''))
    L.push('')
  }
  if (baseline?.findings) {
    const before = new Set(baseline.findings.map(id)), now = new Set(findings.map(id))
    const fixed = baseline.findings.filter((f) => !now.has(id(f))), added = findings.filter((f) => !before.has(id(f)))
    L.push('## Since the last run', '', fixed.length + ' resolved, ' + added.length + ' new.', '')
    fixed.slice(0, 12).forEach((f) => L.push('- resolved: ' + f.rule + ' · ' + f.msg))
    added.slice(0, 12).forEach((f) => L.push('- new: ' + f.rule + ' · ' + f.msg))
    L.push('')
  }
  L.push('## Measurements', '')
  for (const [v, s] of Object.entries(stats)) L.push('- **' + (v === 'mobile' ? 'phone' : v) + ':** body ' + s.bodyPx + 'px, lead ' + s.biggestPx + 'px, sizes ' + s.sizes.join('/') + ', families ' + s.families.join(', ') + ', weights ' + s.weights.join('/') + ', ' + s.hues + ' accent hue(s), first view ' + Math.round(s.mediaShare * 100) + '% imagery, ' + s.contrastChecked + ' texts checked on surfaces and ' + (s.pixelChecked || 0) + ' of ' + s.textOverMedia + ' over pictures, ' + s.tabStopsChecked + ' Tab stops, CLS ' + s.cls + ', LCP ' + s.lcpMs + 'ms')
  L.push('', '## Now look', '', 'Numbers in the pictures match the list above. The script cannot see taste, so open them and answer in one line each:', '',
    ...files.map((f) => '- ' + f), '',
    '1. What do you see first, and is it what matters most here?', '2. Is anything cut, crooked, crowded, empty or doubled that the list does not mention?', '3. Do the icons, corners and photos look like one set?', '4. Would you know what to press next?', '')
  return L.join('\n')
}
