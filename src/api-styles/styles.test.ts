import assert from 'node:assert/strict'
import { test } from 'node:test'
import { COLUMNS, COMPARE, CONTRACTS, PICKS, STYLES } from './styles.ts'

test('every style is unique, linked and compared on every column', () => {
  assert.equal(new Set(STYLES.map((s) => s.id)).size, STYLES.length)
  assert.deepEqual(Object.keys(COMPARE).sort(), STYLES.map((s) => s.id).sort())
  for (const s of STYLES) {
    assert.ok(s.links.length && s.links.every(([, u]) => u.startsWith('https://')), s.id)
    for (const c of COLUMNS) assert.ok(COMPARE[s.id][c], `${s.id} ${c}`)
  }
})

test('every style is picked somewhere', () => {
  const picked = new Set(PICKS.flatMap((p) => p.use))
  for (const s of STYLES) assert.ok(picked.has(s.id), s.id)
})

test('every contract source is unique and linked', () => {
  assert.equal(new Set(CONTRACTS.map((c) => c.id)).size, CONTRACTS.length)
  for (const c of CONTRACTS) assert.ok(c.links.length && c.links.every(([, u]) => u.startsWith('https://')), c.id)
})
