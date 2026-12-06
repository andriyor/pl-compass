import assert from 'node:assert/strict'
import test from 'node:test'

test('finance picker filters by monobank, phone, hosting and licence, and ranks by focus', async () => {
  const { recommend } = await import('./finance.ts')
  const base = { monobank: 'auto', phone: 'iphone', hosting: 'any', focus: 'budget', open: 'any', russian: 'any' } as const
  const run = (q: object) => recommend({ ...base, ...q } as never)
  assert.ok(run({}).every((s) => ['direct', 'bridge'].includes(s.a.monobank)))
  assert.ok(run({ monobank: 'direct' }).every((s) => s.a.monobank === 'direct'))
  assert.ok(run({ hosting: 'self' }).every((s) => s.a.selfHost))
  assert.ok(run({ hosting: 'hosted' }).every((s) => !s.a.selfHost))
  assert.ok(run({ open: 'yes' }).every((s) => s.a.openSource))
  assert.ok(run({ phone: 'iphone' }).every((s) => s.a.ios !== 'none'))
  assert.ok(run({ monobank: 'any' }).length > run({}).length, 'CSV and manual apps join when monobank is optional')
  assert.ok(run({ monobank: 'any', phone: 'any' }).some((s) => s.a.russian === true), 'Russian apps listed when allowed')
  assert.ok(run({ monobank: 'any', phone: 'any', russian: 'exclude' }).every((s) => s.a.russian !== true))
  const top = run({})[0].a
  assert.equal(top.monthlyBudget, 'category', 'the budget focus puts a category-budget app first')
})
