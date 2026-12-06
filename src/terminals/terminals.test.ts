import { test } from 'node:test'
import assert from 'node:assert/strict'
import { ENGINES, TERMINALS, engineOf, rankedMac, verdictTone } from './terminals.ts'

test('terminals are synced, macOS ranks in order', () => {
  assert.ok(TERMINALS.length >= 20)
  const r = rankedMac().map((t) => t.rankMac!)
  assert.deepEqual(r, [...r].sort((a, b) => a - b))
})

test('every terminal lands in an engine family', () => {
  for (const t of TERMINALS) assert.ok(engineOf(t) >= 0, `${t.id}: "${t.engine}"`)
  assert.ok(ENGINES.length >= 5)
  assert.equal(verdictTone('meets all must-haves'), 'ok')
  assert.equal(verdictTone('fails splits'), 'fail')
})

test('recommend filters by OS, licence and Electron, and ranks by focus', async () => {
  const { recommend } = await import('./terminals.ts')
  const base = { os: ['mac'], focus: 'features', open: 'any', electron: 'ok' } as const
  assert.ok(recommend(base).every((s) => s.t.platforms.includes('mac')))
  const everywhere = recommend({ ...base, os: ['mac', 'linux', 'windows'] })
  assert.ok(everywhere.length > 0 && everywhere.every((s) => ['mac', 'linux', 'windows'].every((o) => s.t.platforms.includes(o))))
  assert.ok(!everywhere.some((s) => s.t.id === 'iterm2' || s.t.id === 'windows-terminal'))
  assert.ok(recommend({ ...base, os: ['windows'] }).some((s) => s.t.id === 'windows-terminal'))
  assert.ok(!recommend({ ...base, open: 'yes' }).some((s) => s.t.id === 'rex' || s.t.id === 'terminal-app'))
  assert.ok(!recommend({ ...base, electron: 'no' }).some((s) => s.t.id === 'tabby'))
  assert.equal(recommend({ ...base, os: ['linux'], focus: 'dropdown' })[0].t.features.dropdown !== undefined, true)
  assert.ok(['tabby', 'electerm', 'konsole'].includes(recommend({ ...base, focus: 'ssh' })[0].t.id))
  assert.equal(recommend({ ...base, focus: 'remote' })[0].t.id, 'rex')
})

test('on macOS the notes’ #1 (Rex) leads whenever open source is not required', async () => {
  const { recommend } = await import('./terminals.ts')
  for (const focus of ['speed', 'features', 'agents', 'remote'] as const) {
    const top = recommend({ os: ['mac'], focus, open: 'any', electron: 'ok' })[0]
    assert.equal(top.t.id, 'rex', focus)
  }
})

test('partial SSH support earns half credit; full SSH managers still lead with Electron allowed', async () => {
  const { recommend } = await import('./terminals.ts')
  const withElectron = recommend({ os: ['mac'], focus: 'ssh', open: 'any', electron: 'ok' })
  assert.ok(withElectron.find((s) => s.t.id === 'rex')!.why.includes('+ saved SSH hosts, partly'))
  assert.equal(recommend({ os: ['mac'], focus: 'ssh', open: 'any', electron: 'no' })[0].t.id, 'rex')
})

