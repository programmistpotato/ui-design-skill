#!/usr/bin/env node
// Claude Code plugin hook (Stop): when a screen was changed with this skill and not checked afterwards,
// ask once for the self-check before the turn ends. Silent in every other case.
//
// It only reads the session transcript that Claude Code hands over. UI_DESIGN_SELF_CHECK=off disables it.
import { existsSync, readFileSync } from 'node:fs'
import { basename, dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const SCREEN = /\.(html?|css|scss|sass|less|jsx|tsx|vue|svelte|astro)$/i, NOT_SCREEN = /\.(test|spec|stories|d)\.\w+$|(^|\/)(node_modules|dist|build|shots)\//i
const USED = /"skill"\s*:\s*"ui-design(:[\w-]+)?"|<command-name>\/?ui-design:/

export function decide(input, transcript) {
  if (input.stop_hook_active || input.permission_mode === 'plan') return null
  const lines = transcript.split('\n')
  if (!lines.some((l) => USED.test(l))) return null
  let files = new Set(), everChecked = false
  for (const line of lines) {
    if (!line.includes('"tool_use"') && !line.includes('"user"')) continue
    let entry; try { entry = JSON.parse(line) } catch { continue }
    const content = entry.message?.content
    // only this turn counts: a reminder that was passed over is not repeated for old edits
    if (entry.type === 'user' && !entry.isMeta && (typeof content === 'string' || content?.some?.((c) => c.type === 'text'))) { files = new Set(); continue }
    if (entry.type !== 'assistant' || !Array.isArray(content)) continue
    for (const c of content) {
      if (c.type !== 'tool_use') continue
      const path = c.input?.file_path || ''
      if (/^(Write|Edit|MultiEdit)$/.test(c.name) && SCREEN.test(path) && !NOT_SCREEN.test(path)) files.add(path)
      if (/audit_page\.mjs/.test(c.input?.command || '')) { files = new Set(); everChecked = true }
    }
  }
  if (!files.size) return null
  const names = [...files].slice(0, 4).map((f) => basename(f)).join(', ') + (files.size > 4 ? ' and ' + (files.size - 4) + ' more' : '')
  const script = join(dirname(fileURLToPath(import.meta.url)), 'audit_page.mjs')
  return 'UI self-check: ' + names + ' changed ' + (everChecked ? 'after the last check' : 'and the page has not been checked') + '. Before you finish, run: node "' + script + '" <url or html file> shots --strict. '
    + 'Look at the annotated pictures, fix every FAIL at its cause and run it again. If this change cannot or need not be checked (no browser here, a page behind a login, the user asked for code only), say so in one line instead.'
}

if (process.argv[1] && fileURLToPath(import.meta.url).endsWith(basename(process.argv[1])) && !process.env.NODE_TEST_CONTEXT) {
  try {
    const input = JSON.parse(readFileSync(0, 'utf8'))
    const ask = process.env.UI_DESIGN_SELF_CHECK !== 'off' && input.transcript_path && existsSync(input.transcript_path) && decide(input, readFileSync(input.transcript_path, 'utf8'))
    if (ask) console.log(JSON.stringify({ hookSpecificOutput: { hookEventName: 'Stop', additionalContext: ask } }))
  } catch { /* a reminder must never break the session */ }
}
