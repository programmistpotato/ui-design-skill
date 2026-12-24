// The reminder that asks for the self-check must speak up in one case only.
//   node --test tests/hook.test.mjs
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'
import { decide } from '../scripts/self_check_hook.mjs'

const user = (text) => ({ type: 'user', message: { role: 'user', content: text } })
const result = () => ({ type: 'user', message: { role: 'user', content: [{ type: 'tool_result', content: 'ok' }] } })
const call = (name, input) => ({ type: 'assistant', message: { role: 'assistant', content: [{ type: 'tool_use', name, input }] } })
const log = (...entries) => entries.map((e) => JSON.stringify(e)).join('\n')
const skill = call('Skill', { skill: 'ui-design:ui-design' }), edit = call('Write', { file_path: '/app/src/Hero.tsx' })
const audit = call('Bash', { command: 'node "/x/scripts/audit_page.mjs" http://localhost:5173 shots --strict' })

test('asks when a screen changed and was not checked', () => {
  assert.match(decide({}, log(user('build a page'), skill, result(), edit, result())), /Hero\.tsx changed and the page has not been checked/)
  assert.match(decide({}, log(user('<command-name>/ui-design:build</command-name>'), edit)), /audit_page\.mjs/)
  assert.match(decide({}, log(user('x'), skill, edit, audit, result(), edit)), /after the last check/)
})

test('stays silent otherwise', () => {
  const silent = {
    'the skill was not used': log(user('fix the css'), edit),
    'checked after the last edit': log(user('x'), skill, edit, audit),
    'nothing on screen changed': log(user('x'), skill, call('Write', { file_path: '/app/server.py' }), call('Edit', { file_path: '/app/src/Hero.test.tsx' })),
    'the edit belongs to an earlier turn': log(user('x'), skill, edit, user('thanks, what does this function do?')),
    'an unreadable transcript': 'not json at all "skill":"ui-design" "tool_use"',
  }
  for (const [why, transcript] of Object.entries(silent)) assert.equal(decide({}, transcript), null, why)
  assert.equal(decide({ stop_hook_active: true }, log(user('x'), skill, edit)), null, 'already asked')
  assert.equal(decide({ permission_mode: 'plan' }, log(user('x'), skill, edit)), null, 'plan mode')
})

test('speaks the hook protocol', () => {
  const dir = mkdtempSync(join(tmpdir(), 'ui-hook-')), path = join(dir, 't.jsonl'), script = fileURLToPath(new URL('../scripts/self_check_hook.mjs', import.meta.url))
  writeFileSync(path, log(user('x'), skill, edit))
  const run = (input, env = {}) => spawnSync(process.execPath, [script], { input, encoding: 'utf8', env: { ...process.env, NODE_TEST_CONTEXT: '', ...env } })
  const said = run(JSON.stringify({ transcript_path: path, hook_event_name: 'Stop' }))
  assert.equal(said.status, 0)
  assert.equal(JSON.parse(said.stdout).hookSpecificOutput.hookEventName, 'Stop')
  assert.equal(run(JSON.stringify({ transcript_path: path }), { UI_DESIGN_SELF_CHECK: 'off' }).stdout, '')
  const broken = run('nonsense')
  assert.equal(broken.status + broken.stdout, '0')
  rmSync(dir, { recursive: true, force: true })
})
