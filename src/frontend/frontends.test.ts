import { test } from 'node:test'
import assert from 'node:assert/strict'
import { FEATURES, FRONT, FRONTS, childrenOf, kind, parentOf, render } from './frontends.ts'

test('meta-frameworks nest under the library they are built on', () => {
  assert.deepEqual(childrenOf('react').sort(), ['next', 'react-router'])
  assert.deepEqual(childrenOf('vue'), ['nuxt'])
  assert.deepEqual(childrenOf('svelte'), ['sveltekit'])
  assert.equal(parentOf(FRONT.astro), undefined)
})

test('every tool has a kind, and every top-level tool a rendering approach', () => {
  for (const f of FRONTS) {
    assert.ok(kind(f) >= 0, f.id)
    if (!parentOf(f)) assert.ok(render(f) >= 0, `${f.id}: "${f.rendering}"`)
  }
  assert.equal(render(FRONT.react), 0)
  assert.equal(render(FRONT.svelte), 1)
  assert.equal(render(FRONT.solid), 2)
  assert.equal(render(FRONT.qwik), 3)
  assert.equal(render(FRONT.angular), 4)
  assert.equal(render(FRONT.lit), 5)
  assert.equal(render(FRONT.alpine), 6)
  assert.equal(render(FRONT.htmx), 7)
})

test('feature values start with + or -', () => {
  for (const f of FRONTS) for (const { key } of FEATURES) assert.match(f.features[key], /^[+-]/, `${f.id}.${key}`)
})
