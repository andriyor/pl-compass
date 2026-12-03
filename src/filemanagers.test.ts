import assert from 'node:assert/strict'
import test from 'node:test'

test('file manager picker filters by OS, price and licence, and ranks by focus', async () => {
  const { recommend, isFree } = await import('./filemanagers.ts')
  const base = { os: ['mac'], focus: 'servers', price: 'any', open: 'any' } as const
  const ids = (a: object) => recommend({ ...base, ...a } as never).map((s) => s.f.id)
  const mac = ids({})
  assert.ok(mac.length > 5 && mac.every((id) => !['dolphin', 'files'].includes(id)), 'macOS only')
  assert.equal(mac[0], 'commander-one')
  assert.ok(ids({ os: ['mac', 'windows', 'linux'] }).every((id) => ['mucommander', 'doublecmd', 'fman', 'file-commander', 'freeman'].includes(id)))
  assert.ok(recommend({ ...base, price: 'free' }).every((s) => isFree(s.f)))
  assert.ok(recommend({ ...base, open: 'yes' }).every((s) => s.f.openSource))
  const cleanup = ids({ focus: 'cleanup' })
  assert.ok(cleanup.indexOf('cocoatech') < cleanup.indexOf('marta'), 'folder size lifts Path Finder above Marta')
})
