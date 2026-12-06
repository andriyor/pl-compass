import { test } from 'node:test'
import assert from 'node:assert/strict'
import { FEATURES, FRAMEWORKS, TREE, treeIds } from './frameworks.ts'
import { LANGS } from '../languages/languages.ts'

test('every synced framework uses a known language', () => {
  for (const f of FRAMEWORKS) assert.ok(LANGS[f.lang], `${f.id}: ${f.lang}`)
})

test('the family tree lists every framework exactly once, and nothing else', () => {
  const ids = TREE.flatMap((g) => treeIds(g.roots))
  assert.equal(new Set(ids).size, ids.length, 'a framework appears twice')
  assert.deepEqual([...ids].sort(), FRAMEWORKS.map((f) => f.id).sort())
})

test('each framework sits in the tree group of its language', () => {
  for (const g of TREE) for (const id of treeIds(g.roots)) assert.ok(g.langs.includes(FRAMEWORKS.find((f) => f.id === id)!.lang), id)
})

test('feature values start with + or - so the heatmap can colour them', () => {
  for (const f of FRAMEWORKS) for (const { key } of FEATURES) assert.match(f.features[key], /^[+-]/, `${f.id}.${key}`)
})

test('speed and ease are rated 1-5 for every framework', () => {
  for (const f of FRAMEWORKS) for (const v of [f.speed, f.ease]) assert.ok(Number.isInteger(v) && v >= 1 && v <= 5, f.id)
})
