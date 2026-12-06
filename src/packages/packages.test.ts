import { test } from 'node:test'
import assert from 'node:assert/strict'
import { BOX, LAYOUTS, PMS, level } from './packages.ts'

test('package managers are ranked and dated', () => {
  assert.ok(PMS.length >= 5)
  for (let i = 1; i < PMS.length; i++) assert.ok(PMS[i - 1].rankFit >= PMS[i].rankFit)
  for (const p of PMS) assert.ok(p.year > 2000 && p.stars > 0, p.id)
})

test('every rated value starts with + or -', () => {
  for (const p of PMS) for (const { key } of [...LAYOUTS, ...BOX]) {
    const v = p.features[key]
    if (v) assert.match(v, /^[+-]/, `${p.id}.${key}: "${v}"`)
  }
  assert.equal(level(''), -1)
  assert.equal(level('+- partly'), 1)
})
