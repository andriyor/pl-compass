import { test } from 'node:test'
import assert from 'node:assert/strict'
import { EDITORS, GROUPS, level, ranked } from './editors.ts'

test('editors are synced, ranked ones in order', () => {
  assert.ok(EDITORS.length >= 20)
  const r = ranked().map((e) => e.rank!)
  assert.deepEqual(r, [...r].sort((a, b) => a - b))
})

test('feature levels follow the +/- convention', () => {
  assert.equal(level('+ built in'), 2)
  assert.equal(level('+- partly'), 1)
  assert.equal(level('- no'), 0)
  assert.equal(level('via plugin x'), 1)
  assert.equal(level(''), -1)
  assert.equal(level('works only inside tsconfig'), 3)
  assert.ok(GROUPS.every((g) => g.keys.length))
})
