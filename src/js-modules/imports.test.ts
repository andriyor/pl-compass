import assert from 'node:assert/strict'
import { test } from 'node:test'
import { FORMS, formatOf } from './imports.ts'

test('extensions win over package.json type', () => {
  for (const type of ['module', 'commonjs', 'none'] as const) {
    assert.equal(formatOf('.mjs', type, false).format, 'ESM')
    assert.equal(formatOf('.cjs', type, true).format, 'CommonJS')
  }
})

test('.js follows type, and syntax only matters without one', () => {
  assert.equal(formatOf('.js', 'module', false).format, 'ESM')
  assert.equal(formatOf('.js', 'commonjs', true).format, 'CommonJS')
  assert.equal(formatOf('.js', 'none', true).format, 'ESM')
  assert.equal(formatOf('.js', 'none', false).format, 'CommonJS')
})

test('import forms have unique ids and work somewhere', () => {
  assert.equal(new Set(FORMS.map((f) => f.id)).size, FORMS.length)
  for (const f of FORMS) assert.ok(f.esm || f.cjs, f.id)
})

test('every import form links to its docs over https', () => {
  for (const f of FORMS) {
    assert.ok(f.links.length > 0, f.id)
    for (const [, url] of f.links) assert.match(url, /^https:\/\//, f.id)
  }
})
