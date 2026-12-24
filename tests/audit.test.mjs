// The checker's own check: every planted mistake in cases.mjs must be found, and the same screen
// done right must not be reported. Needs Chrome.
//
//   node --test tests/audit.test.mjs               all cases, a few minutes
//   CASE=popup node --test tests/audit.test.mjs    only cases whose name contains "popup"
import assert from 'node:assert/strict'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, before, test } from 'node:test'
import { launch } from '../scripts/audit/chrome.mjs'
import { helper } from '../scripts/audit/passes.mjs'
import { RULES } from '../scripts/audit/rules.mjs'
import { audit } from '../scripts/audit_page.mjs'
import { cases, page } from './cases.mjs'

const PASS = { 'nav-lost': 'widths', 'dead-control': 'clicks', 'empty-tab': 'clicks', 'click-error': 'clicks', 'popup-escape': 'clicks', 'popup-cut': 'clicks', 'form-silent': 'clicks', 'form-accepts-empty': 'clicks', 'native-dialog': 'clicks', 'popup-focus': 'clicks', 'fixed-tall': 'widths', 'reduced-motion': 'preferences', 'dark-contrast': 'preferences' }
const pass = (c) => PASS[c.rule] || (/between/.test(c.name) ? 'widths' : /menu/.test(c.name) ? 'clicks' : null)
const title = (c) => c.rule + (c.name ? ' (' + c.name + ')' : '')
const dir = mkdtempSync(join(tmpdir(), 'ui-cases-'))
let browser, lab

before(async () => { browser = await launch(); lab = await helper(browser) })
after(() => { browser.close(); rmSync(dir, { recursive: true, force: true }) })

async function run(c, kind, i) {
  const file = join(dir, i + '.' + kind + '.html')
  writeFileSync(file, c[kind])
  const report = await audit(browser, lab, file, { shots: join(dir, i + kind), wait: 250, extra: [pass(c)].filter(Boolean) })
  return report.findings
}

test('finds planted mistakes and leaves good pages alone', { concurrency: 6 }, async (t) => {
  const list = cases.filter((c) => title(c).includes(process.env.CASE || ''))
  await Promise.all(list.map((c, i) => t.test(title(c), async () => {
    const [bad, good] = [await run(c, 'bad', i), await run(c, 'good', i)]
    const brief = (fs) => fs.filter((f) => f.level !== 'INFO').map((f) => f.level + ' ' + f.rule + ': ' + f.msg).join('\n') || 'nothing'
    assert.ok(bad.some((f) => f.rule === c.rule), 'missed; the bad page only gave:\n' + brief(bad))
    assert.ok(!good.some((f) => f.rule === c.rule), 'false alarm on the good page:\n' + brief(good))
    assert.equal(good.filter((f) => f.level === 'FAIL').length, 0, 'the good page fails something else:\n' + brief(good))
  })))
})

test('a page with nothing wrong gets a clean report', async () => {
  const file = join(dir, 'clean.html')
  writeFileSync(file, page())
  const report = await audit(browser, lab, file, { shots: join(dir, 'clean'), wait: 250 })
  assert.deepEqual(report.findings.filter((f) => f.level !== 'INFO').map((f) => f.rule + ': ' + f.msg), [])
})

test('every rule is reported somewhere and explained in the error guide', () => {
  const read = (p) => readFileSync(new URL('../' + p, import.meta.url), 'utf8')
  const code = ['scripts/audit_page.mjs', ...['page_checks', 'page_layout', 'page_actions', 'passes'].map((n) => 'scripts/audit/' + n + '.mjs')].map(read).join(''), guide = read('references/ui-errors.md')
  assert.deepEqual(Object.keys(RULES).filter((r) => !code.includes("'" + r + "'")), [], 'declared but never reported')
  assert.deepEqual(Object.keys(RULES).filter((r) => !guide.includes('`' + r + '`')), [], 'missing from references/ui-errors.md')
})
