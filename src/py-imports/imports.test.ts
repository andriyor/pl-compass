import assert from 'node:assert/strict'
import { test } from 'node:test'
import { FORMS, RUNS, STYLES, importResult } from './imports.ts'

test('a script sees its own folder; -m and installed code see the package', () => {
  assert.deepEqual(STYLES.map((s) => importResult('script', s.v).ok), [false, false, true])
  for (const run of ['module', 'installed'] as const) assert.deepEqual(STYLES.map((s) => importResult(run, s.v).ok), [true, true, false])
})

test('every failure names a real Python error', () => {
  for (const r of RUNS) for (const s of STYLES) {
    const res = importResult(r.v, s.v)
    if (!res.ok) assert.match(res.message, /^(ImportError|ModuleNotFoundError): /, `${r.v} ${s.v}`)
  }
})

test('import forms are unique and linked', () => {
  assert.equal(new Set(FORMS.map((f) => f.id)).size, FORMS.length)
  for (const f of FORMS) assert.ok(f.links.length && f.links.every(([, u]) => u.startsWith('https://')), f.id)
})
