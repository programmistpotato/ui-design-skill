#!/usr/bin/env node
// Find the UI mistakes in a rendered page: open it, look at it, use it, and say what to fix.
//
//   node scripts/audit_page.mjs http://localhost:5173/               -> shots/audit.md, audit.json, screenshots
//   node scripts/audit_page.mjs dist/index.html out/                  -> a local file or folder works too
//   node scripts/audit_page.mjs URL shots --baseline shots/audit.json -> what got better, what got worse
//   node scripts/audit_page.mjs URL shots --strict                    -> exit 1 while any FAIL is left
//   node scripts/audit_page.mjs URL shots --quick                     -> only the two main views, no clicking
//
// Passes: desktop 1440 and phone 390 in full (text contrast on surfaces and over pictures, type, spacing,
// alignment, names, copy, imagery, motion), hover and Tab, eight more widths from 320 to 1920,
// buttons, menus and forms clicked, dark theme if there is one, and reduced motion.
// Clicking is on for local addresses only (--click allows it elsewhere, --no-click turns it off) and
// requests that could change data are blocked while it runs.
// Other flags: --wait <ms> before measuring, --only desktop|mobile.
// Needs Node 18+ and an installed Chrome, Chromium or Edge. Nothing is downloaded.
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { launch, serve } from './audit/chrome.mjs'
import * as run from './audit/passes.mjs'
import { markdown, merge, score } from './audit/rules.mjs'

const VIEWS = { desktop: { w: 1440, h: 900, dpr: 1, mobile: false }, mobile: { w: 390, h: 844, dpr: 2, mobile: true } }
const LOCAL = /^https?:\/\/(localhost|127\.|0\.0\.0\.0|\[::1\]|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|[^/:]+\.(local|localhost|test)(?=[:/]|$))/i

export async function audit(browser, lab, target, { shots, wait = 1200, only = ['desktop', 'mobile'], extra = ['widths', 'clicks', 'preferences'], click, baseline } = {}) {
  if (!existsSync(shots)) { mkdirSync(shots, { recursive: true }); writeFileSync(join(shots, '.gitignore'), '*\n') }   // only in a folder of our own
  // pictures of an earlier run must not be mistaken for this one
  else if (existsSync(join(shots, 'audit.json'))) for (const f of readdirSync(shots)) if (/^((desktop|mobile)(-annotated(-\d)?|-open-\d)?|tablet|dark)\.png$/.test(f)) rmSync(join(shots, f))

  const [path, tail = ''] = /^[a-z][a-z\d+.-]+:/i.test(target) ? [target] : target.split(/(?=[?#])/, 2)
  const fromDisk = !/^https?:/i.test(path), site = fromDisk ? await serve(path.replace(/^file:\/\//, '')) : null
  const url = site ? site.url + tail : target
  const clicking = click ?? (fromDisk || LOCAL.test(url)), found = [], stats = {}, files = [], frozen = {}, pages = {}, tried = [], navs = {}
  let spared = 0
  try {
    for (const name of only) {
      const page = pages[name] = await run.open(browser, url, VIEWS[name], { wait }), mobile = name === 'mobile'
      await page.shot(join(shots, name + '.png'))
      const r = await run.base(page, lab, mobile)
      stats[name] = r.stats; navs[name] = await page.eval('window.__uiAudit.nav()'); pages.dark ||= r.supportsDark
      r.stats.tabStopsChecked = await run.keyboard(page, mobile ? 14 : 24)
      if (!mobile) await run.hover(page)
      frozen[name] = await run.freeze(page, lab)
      const seen = (list) => [...new Set(list)]
      for (const e of seen(page.errors).slice(0, 5)) found.push({ level: 'FAIL', rule: 'console-error', key: e, view: name, refs: [], where: null, msg: 'Console error: ' + e.slice(0, 160), fix: 'Fix the script; the part of the page it draws may be missing.' })
      for (const f of page.failed.filter((f, i, l) => !/favicon/.test(f.url) && l.findIndex((o) => o.url === f.url) === i).slice(0, 5)) {
        const away = /^ERR_(INTERNET|NAME|CONNECTION|ADDRESS|PROXY|TUNNEL|NETWORK|TIMED)/.test(f.why) && !LOCAL.test(f.url)
        found.push({ level: away ? 'WARN' : 'FAIL', rule: 'request-failed', key: f.url, view: name, refs: [], where: null, msg: (away ? 'Could not reach ' : 'Request failed: ' + f.why + ' ') + f.url.slice(0, 120), fix: away ? 'Check the address. If this machine is offline, the page was judged without this file.' : 'Fix the path, or remove the reference.' })
      }
      found.push(...await run.take(page, name))
    }
    const wide = VIEWS[only[0]], does = (n) => extra.includes(n)
    if (does('widths') && pages.desktop) found.push(...await run.sweep(browser, url, pages.desktop, navs.desktop, { shots, wide, phone: navs.mobile, wait }))
    if (does('clicks') && clicking) {
      for (const name of only) {
        const known = new Set(tried)
        const c = await run.clicks(pages[name], url, { wait: Math.min(wait, 900), shots, tag: name, most: name === 'desktop' ? 22 : 8, trusted: fromDisk, only: name === 'mobile' && pages.desktop ? (b) => !known.has(b.name) : null })
        tried.push(...c.tried); pages[name].pictures = c.pictures; spared = Math.max(spared, c.spared)
        found.push(...await run.take(pages[name], name))
      }
    }
    if (does('preferences')) found.push(...await run.preferences(browser, lab, url, wide, { wait, dark: pages.dark, shots }))
    // the dark pass repeats what an unthemed part of the page already failed in light
    const light = new Set(found.filter((f) => f.rule === 'contrast').map((f) => f.key))
    const findings = merge(found.filter((f) => !(f.rule === 'dark-contrast' && light.has(f.key)))), scores = score(findings)
    for (const name of only) {
      const list = await run.sheets(lab, frozen[name], findings, name, shots)
      files.push(list.join(', ') + ': the whole page' + (name === 'mobile' ? ' on a phone, screens side by side' : ''), ...(pages[name].pictures || []))
    }
    if (does('widths') && pages.desktop) files.push('tablet.png: 768px wide')
    if (does('preferences') && pages.dark) files.push('dark.png: dark theme')
    const checked = [...only.map((n) => (n === 'mobile' ? 'phone 390' : 'desktop 1440')), ...(extra.length ? [does('widths') && pages.desktop && run.WIDTHS.length + ' more widths from 320 to 1920', does('clicks') && (clicking ? tried.length + ' controls clicked' + (spared ? ' (' + spared + ' left alone: delete, pay and the like)' : '') : 'nothing clicked (not a local address, or --no-click)'), does('preferences') && (pages.dark ? 'dark theme' : 'no dark theme'), does('preferences') && 'reduced motion'] : ['quick run: no other widths, clicks, dark theme or reduced motion'])].filter(Boolean)
    const report = { target, url, date: new Date().toISOString(), checked, scores, counts: Object.fromEntries(['FAIL', 'WARN', 'INFO'].map((l) => [l, findings.filter((f) => f.level === l).length])), stats, findings: findings.map(({ at, refs, view, ...f }) => f) }
    report.markdown = markdown({ target, findings, scores, stats, checked, files, baseline })
    return report
  } finally {
    for (const p of [pages.desktop, pages.mobile]) if (p) await p.close().catch(() => {})
    site?.close()
  }
}

if (process.argv[1] && import.meta.url.endsWith(encodeURI(process.argv[1].split(/[\\/]/).pop()))) {
  const args = process.argv.slice(2), flag = (n) => args.includes(n), valued = ['--baseline', '--wait', '--only']
  const opt = (n, fallback) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : fallback }
  const [target, shots = 'shots'] = args.filter((a, i) => !a.startsWith('--') && !valued.includes(args[i - 1]))
  const only = opt('--only', 'desktop,mobile').split(',').map((v) => (v === 'phone' ? 'mobile' : v)).filter((v) => VIEWS[v])
  if (!target || flag('--help') || !only.length) {
    console.log(readFileSync(new URL(import.meta.url), 'utf8').split('\n').slice(1, 18).map((l) => l.replace(/^\/\/ ?/, '')).join('\n'))
    process.exit(flag('--help') ? 0 : 2)
  }
  const basePath = opt('--baseline')
  const baseline = basePath && existsSync(basePath) ? JSON.parse(readFileSync(basePath, 'utf8')) : null
  if (basePath && !baseline) console.error('No baseline at ' + basePath + ', so there is nothing to compare with.')
  let browser
  try {
    browser = await launch()
    const report = await audit(browser, await run.helper(browser), target, { shots, wait: Number(opt('--wait', 1200)), only, ...(flag('--quick') ? { extra: [] } : {}), click: flag('--no-click') ? false : flag('--click') ? true : undefined, baseline })
    writeFileSync(join(shots, 'audit.md'), report.markdown)
    writeFileSync(join(shots, 'audit.json'), JSON.stringify({ ...report, markdown: undefined }, null, 2))
    browser.close()
    process.stdout.write(report.markdown + '\nSaved in ' + shots + '/ (audit.md, audit.json and the pictures)\n', () => process.exit(flag('--strict') && report.counts.FAIL ? 1 : 0))
  } catch (e) {
    browser?.close()
    console.error('The audit could not run: ' + e.message)
    process.exit(2)
  }
}
