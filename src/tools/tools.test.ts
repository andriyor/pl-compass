import { test } from 'node:test'
import assert from 'node:assert/strict'
import { CATS, TOOLS, inCat } from './tools.ts'

test('every tool on the site has known categories, a year and stars', () => {
  assert.ok(TOOLS.length >= 40)
  for (const t of TOOLS) {
    assert.ok(t.categories.length && t.categories.every((c) => CATS[c]), `${t.id}: ${t.categories}`)
    assert.ok(t.year > 2000 && t.stars > 0, t.id)
  }
})

test('every category has tools, and bundler built_on names point at synced tools', () => {
  for (const c of Object.keys(CATS)) assert.ok(inCat(c).length, c)
  const names = new Set(TOOLS.map((t) => t.name.toLowerCase()))
  for (const t of inCat('bundler')) for (const b of t.builtOn.split(',').filter(Boolean)) assert.ok(names.has(b.trim().toLowerCase()), `${t.id} built on ${b}`)
})
