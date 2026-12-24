// The guides must not teach colours that fail their own rule: every text tone in a palette
// has to reach 4.5:1 on every flat background of that palette. No browser needed.
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'

const ROOT = new URL('../', import.meta.url)
const read = (p) => readFileSync(new URL(p, ROOT), 'utf8')
const lum = (h) => { const [r, g, b] = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((v) => v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4); return 0.2126 * r + 0.7152 * g + 0.0722 * b }
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05) }
// a saturated canvas or focal card carries full ink only; the greys stay on the calm surfaces
const vivid = (h) => { const c = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); return Math.max(...c) - Math.min(...c) > 160 }
const tokens = (css) => Object.fromEntries([...css.matchAll(/--([a-z0-9-]+)\s*:\s*(#[0-9a-f]{6})\b/gi)].map((m) => [m[1], m[2]]))

function problems(name, t) {
  const out = []
  const need = (fg, bg) => { if (t[fg] && t[bg] && ratio(t[fg], t[bg]) < 4.5) out.push(`${name}: --${fg} ${t[fg]} on --${bg} ${t[bg]} is ${ratio(t[fg], t[bg]).toFixed(2)}:1`) }
  // a card that is as dark as the ink carries its own light text
  const flat = Object.keys(t).filter((k) => /^(canvas|frame|surface|raised|stage|sky|tint|tile)(-\d)?$/.test(k) && ratio(t.ink, t[k]) > 3)
  for (const bg of flat) for (const fg of vivid(t[bg]) ? ['ink'] : ['ink', 'ink-2', 'ink-3']) need(fg, bg)
  need('accent-ink', 'accent'); need('on-accent', 'accent'); need('on-pop', 'pop'); need('on-action', 'action'); need('on-dark', 'dark'); need('on-dark-2', 'dark')
  return out
}

const sources = []
const library = read('references/direction-library.md')
for (const part of library.split(/^## /m).slice(1)) { const css = part.match(/```css\n([\s\S]*?)```/); if (css) sources.push(['direction-library: ' + part.split('\n')[0], tokens(css[1])]) }
const base = tokens(read('templates/ui-kit/kit.css').match(/^:where\(\[data-direction\]\) \{[\s\S]*?\n\}/m)[0])
for (const m of read('templates/ui-kit/directions.css').matchAll(/^\[data-direction="([\w-]+)"\] \{([\s\S]*?)\n\}/gm)) sources.push(['ui-kit: ' + m[1], { ...base, ...tokens(m[2]) }])
for (const dir of readdirSync(new URL('skills/', ROOT))) {
  const text = read(`skills/${dir}/SKILL.md`)
  for (const m of text.matchAll(/```css\n([\s\S]*?)```/g)) for (const block of m[1].split(/(?=--canvas:)/)) { const t = tokens(block); if (t.ink && t.canvas) sources.push([dir, t]) }
}

test('the guides hold palettes to check', () => { assert.ok(sources.length >= 20, sources.length + ' palettes found') })
for (const [name, t] of sources) test('readable text in ' + name, () => { assert.ok(t.ink, 'no --ink'); assert.deepEqual(problems(name, t), []) })

test('readable muted text in the ten expressive directions', () => {
  const rows = read('references/award-patterns-and-directions.md').split('\n').filter((l) => /^\| \*\*\d+\. /.test(l))
  const bad = []
  for (const row of rows) {
    const cells = row.split('|').map((c) => c.trim()), parts = cells[2].split(' / ')
    if (parts.length < 6) continue
    const hex = (s) => [...s.matchAll(/#[0-9A-F]{6}/gi)].map((m) => m[0]), muted = hex(parts[4])[0], ink = hex(parts[3])[0]
    for (const bg of [...hex(parts[0]), ...hex(parts[1])]) if (ratio(ink, bg) > 7 && !vivid(bg) && ratio(muted, bg) < 4.5) bad.push(`${cells[1]} ${muted} on ${bg} is ${ratio(muted, bg).toFixed(2)}:1`)
  }
  assert.ok(rows.length >= 10); assert.deepEqual(bad, [])
})
