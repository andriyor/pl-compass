import { test } from 'node:test'
import assert from 'node:assert/strict'
import { KINDS, OPINIONS, OPINION_COLS, OXLINT, PRESETS } from './presets.ts'

test('presets are unique, dated, linked and grouped by a known kind', () => {
  assert.equal(new Set(PRESETS.map((p) => p.pkg)).size, PRESETS.length)
  for (const p of PRESETS) {
    assert.ok(KINDS[p.kind], p.pkg)
    assert.match(p.released, /^\d{4}-\d{2}-\d{2}$/, p.pkg)
    assert.match(p.url, /^https:\/\//, p.pkg)
  }
})

test('every opinion column is a style guide in the table or an Oxlint config', () => {
  const styles = new Set([...PRESETS.filter((p) => p.kind === 'style').map((p) => p.name), ...OXLINT.map((o) => o.name)])
  for (const c of OPINION_COLS) assert.ok(styles.has(c), c)
  for (const o of OPINIONS) assert.deepEqual(Object.keys(o.values).sort(), [...OPINION_COLS].sort(), o.rule)
})
