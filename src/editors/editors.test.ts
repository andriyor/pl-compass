import { test } from 'node:test'
import assert from 'node:assert/strict'
import { EDITOR, EDITORS, GROUPS, PROJECT_COUNTS, PROJECT_MEMORY, level, ranked } from './editors.ts'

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

test('recommend filters by OS, licence, price and forced AI, and ranks by focus', async () => {
  const { recommend, isFree } = await import('./editors.ts')
  const base = { os: ['mac'], focus: 'typescript', forced: 'any', open: 'any', price: 'any' } as const
  const ids = (a: Partial<typeof base> | object) => recommend({ ...base, ...a } as never).map((s) => s.e.id)
  assert.deepEqual(ids({}).slice(0, 3), ['zed', 'jetbrains-webstorm', 'vscode'])
  assert.ok(recommend({ ...base, os: ['mac', 'linux', 'windows'] }).every((s) => ['mac', 'linux', 'windows'].every((o) => s.e.platforms.includes(o))))
  assert.ok(!ids({}).includes('notepads') && ids({ os: ['windows'] }).includes('notepads'))
  assert.equal(ids({ focus: 'ide' })[0], 'jetbrains-webstorm')
  assert.equal(ids({ focus: 'ai' })[0], 'cursor')
  assert.ok(!ids({ forced: 'no' }).some((id) => ['cursor', 'windsurf', 'kiro', 'antigravity'].includes(id)) && ids({ forced: 'no' }).includes('zed'))
  assert.ok(recommend({ ...base, price: 'free' }).every((s) => isFree(s.e)) && !ids({ price: 'free' }).includes('sublime'))
  assert.ok(recommend({ ...base, open: 'yes' }).every((s) => s.e.openSource))
  assert.ok(!ids({}).some((id) => ['atom', 'textmate'].includes(id)), 'archived editors are never suggested')
})

test('project memory test: editors exist and memory grows with projects', () => {
  for (const m of PROJECT_MEMORY) {
    assert.ok(EDITOR[m.id], m.id)
    assert.equal(m.gb.length, PROJECT_COUNTS.length)
    assert.ok(m.gb.every((v, i) => i === 0 || v > m.gb[i - 1]), m.id)
  }
})
