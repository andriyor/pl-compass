import { test } from 'node:test'
import assert from 'node:assert/strict'
import { GUI, GUIS, GUI_GROUPS, TARGETS, draws, targets } from './guis.ts'
import { LANGS } from '../languages/languages.ts'

test('every GUI library has a known language and exactly one group', () => {
  for (const g of GUIS) {
    assert.ok(LANGS[g.lang], g.id)
    assert.equal(GUI_GROUPS.filter((x) => x.langs.includes(g.lang)).length, 1, g.id)
  }
})

test('the drawing groups put the well-known cases where they belong', () => {
  assert.equal(draws(GUI.electron), 0)
  assert.equal(draws(GUI.tauri), 1)
  assert.equal(draws(GUI.nicegui), 2)
  assert.equal(draws(GUI.maui), 3)
  assert.equal(draws(GUI.qt), 4)
  assert.equal(draws(GUI.flutter), 5)
  assert.equal(draws(GUI.egui), 6)
  assert.equal(draws(GUI.ratatui), 7)
})

test('every library runs somewhere', () => {
  for (const g of GUIS) assert.ok(TARGETS.some((t) => targets(g)[t] > 0), g.id)
  assert.equal(targets(GUI.maui).Linux, 0)
  assert.equal(targets(GUI.relm4).Linux, 2)
  assert.equal(targets(GUI.relm4).Windows, 1)
  assert.equal(targets(GUI.lvgl).Embedded, 2)
})
