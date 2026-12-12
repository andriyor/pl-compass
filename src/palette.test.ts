import { test } from 'node:test'
import assert from 'node:assert/strict'
import { flatten, matchTabs } from './palette.ts'

test('the palette flattens the tree and matches words in any order', () => {
  const leaves = flatten([
    { label: 'JavaScript', children: [{ label: 'Lint & format', tab: 'quality' }] },
    { label: 'Python', children: [{ label: 'Lint & format', tab: 'py-quality' }] },
    { label: 'Terminals', tab: 'terminals' },
  ])
  assert.deepEqual(leaves.map((l) => l.trail), ['JavaScript', 'Python', ''])
  assert.deepEqual(matchTabs(leaves, 'lint py').map((l) => l.tab), ['py-quality'])
  assert.equal(matchTabs(leaves, '').length, 3)
  assert.deepEqual(matchTabs(leaves, 'zzz'), [])
})
