import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
// @ts-expect-error plain JS module without types
import { parseBrewfile } from '../../scripts/brewfile.mjs'

test('parseBrewfile keeps sections and groups, drops comments, work tools, taps and disabled lines', () => {
  const text = `# intro
# ------------------------------------------------------------------------------
# Development
# ------------------------------------------------------------------------------
tap "a/b"
# editors
brew "neovim"
# brew "neovide" # disabled
cask "zed" # personal remark
brew "maven" # for work
vscode "x.y"
# ------------------------------------------------------------------------------
# App Store applications
# ------------------------------------------------------------------------------
mas "Dato", id: 1470584107 # time zones
`
  assert.deepEqual(parseBrewfile(text), [
    { title: 'Development', groups: [{ title: 'editors', items: [{ kind: 'brew', id: 'neovim' }, { kind: 'cask', id: 'zed' }] }] },
    { title: 'App Store applications', groups: [{ title: '', items: [{ kind: 'mas', id: 'mas-1470584107', name: 'Dato' }] }] },
  ])
})

test('setup.json never carries Brewfile comments', () => {
  const json = readFileSync(new URL('./setup.json', import.meta.url), 'utf8')
  assert.ok(!/remark|for work|"comment"/.test(json))
  assert.ok(JSON.parse(json).length >= 4)
})

test('obsidian-setup.json lists only grouped, enabled plugins', () => {
  const o = JSON.parse(readFileSync(new URL('./obsidian-setup.json', import.meta.url), 'utf8'))
  const plugins = o.groups.flatMap((g: { plugins: { id: string; author: string }[] }) => g.plugins)
  assert.ok(plugins.length >= 20 && new Set(plugins.map((p: { id: string }) => p.id)).size === plugins.length, 'no plugin twice')
  assert.ok(!plugins.some((p: { id: string }) => ['nldates-obsidian', 'todo-sidebar', 'obsidian-importer', 'find-unlinked-files', 'toggl-tasks'].includes(p.id)))
  assert.ok(o.hotkeys.every((h: { keys: string[] }) => h.keys.length >= 2))
})

test('homelab.json leaves out adult and helper services and never carries compose details', () => {
  const json = readFileSync(new URL('./homelab.json', import.meta.url), 'utf8')
  const ids = JSON.parse(json).flatMap((g: { items: { id: string }[] }) => g.items.map((i) => i.id))
  assert.ok(ids.length >= 20)
  assert.ok(!ids.some((id: string) => ['whisparr', 'stash', 'beszel-agent', 'karakeep-meilisearch'].includes(id)))
  assert.ok(!/ports|environment|volumes|\.env|oreh\.uk/.test(json))
})

test('apiclients.json carries only front matter facts, never the notes\' Ukrainian prose or subscription fields', () => {
  const json = readFileSync(new URL('../api-clients/apiclients.json', import.meta.url), 'utf8')
  const clients = JSON.parse(json)
  assert.ok(clients.length >= 15)
  assert.ok(!/[\u0400-\u04FF]/.test(json), 'no Cyrillic text')
  assert.ok(!/sub_|usd|sponsor/i.test(json))
})

test('filemanagers.json carries only front matter facts, never the notes\' prose', () => {
  const json = readFileSync(new URL('../file-managers/filemanagers.json', import.meta.url), 'utf8')
  const fms = JSON.parse(json)
  assert.ok(fms.length >= 25)
  assert.ok(!/[\u0400-\u04FF]/.test(json), 'no Cyrillic text')
  assert.deepEqual(fms.map((f) => f.rank), [...fms.map((f) => f.rank)].sort((a, b) => a - b), 'sorted by rank')
})
