import { test } from 'node:test'
import assert from 'node:assert/strict'
import { markerFor, recommend, type Answers } from './recommend.ts'

const base: Answers = { build: 'back', priority: 'ship', typing: 'any', goal: 'job', knows: 'none', runtime: 'any', load: 'normal' }
const ids = (a: Partial<Answers>, n = 1) => recommend({ ...base, ...a }).slice(0, n).map((s) => s.id)

test('front end, knows JS → TypeScript', () => {
  assert.deepEqual(ids({ build: 'front', knows: 'js', priority: 'safety' }), ['ts'])
})
test('systems with safety first → Rust', () => {
  assert.deepEqual(ids({ build: 'systems', priority: 'safety', typing: 'static' }), ['rust'])
})
test('data / ML → Python', () => {
  assert.deepEqual(ids({ build: 'data' }), ['python'])
})
test('mobile depends on the platform', () => {
  assert.deepEqual(ids({ build: 'ios' }), ['swift'])
  assert.deepEqual(ids({ build: 'android' }), ['kotlin'])
  const kotlinOnIos = recommend({ ...base, build: 'ios' }).find((s) => s.id === 'kotlin')!
  assert.ok(kotlinOnIos.why.some((w) => w.includes('Kotlin Multiplatform')))
  assert.deepEqual(ids({ build: 'cross' }), ['dart'])
})
test('short-lived back end avoids JVM warm-up', () => {
  assert.ok(!['java', 'kotlin', 'csharp'].includes(ids({ runtime: 'short', typing: 'static' })[0]))
})
test('many connections → a cheap-task runtime, never PHP or Ruby', () => {
  const top = ids({ load: 'many' }, 3)
  assert.ok(['go', 'elixir', 'csharp', 'rust', 'kotlin', 'java'].includes(top[0]))
  assert.ok(!top.includes('php') && !top.includes('ruby'))
})
test('fast CLI → Rust, Go or Zig', () => {
  assert.ok(['rust', 'go', 'zig'].includes(ids({ build: 'cli', priority: 'speed' })[0]))
})
test('learning goal skips what you know', () => {
  const top = ids({ build: 'front', knows: 'js', goal: 'learn' })[0]
  assert.notEqual(top, 'js')
  assert.notEqual(top, 'ts')
})
test('scores stay within 0..100 and the marker on the map', () => {
  const s = recommend({ build: 'systems', priority: 'speed', typing: 'static', goal: 'learn', knows: 'js', runtime: 'short', load: 'many' })
  for (const x of s) assert.ok(x.score >= 0 && x.score <= 100)
  const m = markerFor(s)
  assert.ok(m.x >= 0 && m.x <= 1 && m.y >= 0 && m.y <= 1)
})
