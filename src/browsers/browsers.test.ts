import assert from 'node:assert/strict'
import test from 'node:test'
import { BROWSERS, ENGINES, MEMORY, TAB_MANAGERS, withTabFeatures } from './browsers.ts'

test('browser notes sync with unique ids, ranks in order and known engines', () => {
  const ids = BROWSERS.map((b) => b.id)
  assert.equal(new Set(ids).size, ids.length)
  assert.deepEqual(BROWSERS.map((b) => b.rank), [...BROWSERS.map((b) => b.rank)].sort((a, b) => a - b))
  const engines = new Set<string>(ENGINES.map((e) => e.title))
  assert.ok(BROWSERS.every((b) => engines.has(b.engine)), 'every engine has a group')
  assert.ok(withTabFeatures().some((b) => b.id === 'chrome'))
})

test('restored tabs cost less than loaded ones, and every tab manager says how it syncs', () => {
  for (const m of MEMORY) assert.ok(m.restored < m.loaded && m.loadedOnRestore < 200, m.name)
  assert.ok(TAB_MANAGERS.length > 0 && TAB_MANAGERS.every((t) => !t.sync || t.syncHow))
})

test('browser picker filters by engine and licence, and re-ranks by focus', async () => {
  const { recommend } = await import('./browsers.ts')
  const base = { os: ['mac'], phone: 'any', focus: 'tabs', engine: 'any', open: 'any' } as const
  const ids = (a: object) => recommend({ ...base, ...a } as never).map((s) => s.b.id)
  assert.ok(recommend({ ...base, engine: 'Blink' }).every((s) => s.b.engine === 'Blink'))
  assert.ok(recommend({ ...base, engine: 'other' }).every((s) => ['Gecko', 'WebKit', 'Servo'].includes(s.b.engine)))
  assert.ok(recommend({ ...base, open: 'yes' }).every((s) => s.b.openSource.startsWith('+') && !s.b.openSource.startsWith('+-')))
  assert.ok(!ids({}).includes('pale-moon') && !ids({}).includes('kiwi-browser'), 'macOS only')
  assert.ok(ids({ os: ['mac', 'windows', 'linux'], phone: 'ios' }).every((id) => !['safari', 'arc', 'orion'].includes(id)), 'Linux and iPhone both required')
  assert.ok(recommend({ ...base, phone: 'android' }).every((s) => s.b.platforms.includes('android')))
  assert.ok(!ids({}).includes('arc'), 'Arc shuts down 2026-12-22')
  const tabs = ids({})
  assert.ok(tabs.indexOf('vivaldi') < tabs.indexOf('opera'), 'tab features lift Vivaldi above Opera')
  const memory = ids({ focus: 'memory' })
  assert.equal(memory[0], 'firefox', 'restore-on-demand lifts Firefox to the top')
  assert.deepEqual(ids({ focus: 'open' }).slice(0, 2).sort(), ['firefox', 'zen'], 'open source puts Firefox and Zen first')
})
