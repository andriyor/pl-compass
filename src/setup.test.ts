import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
// @ts-expect-error plain JS module without types
import { parseBrewfile } from '../scripts/brewfile.mjs'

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
