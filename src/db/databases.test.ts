import { test } from 'node:test'
import assert from 'node:assert/strict'
import { DBS, SCALE, scaled } from './databases.ts'

test('every database on the site has a year, stars and a model', () => {
  assert.ok(DBS.length >= 10)
  for (const d of DBS) assert.ok(d.year > 1980 && d.stars > 0 && d.model, d.id)
})

test('scaling ratings start with + or -, and the core databases have them', () => {
  for (const d of scaled()) for (const { key } of SCALE) assert.match(d.features[key], /^[+-]/, `${d.id}.${key}`)
  const names = scaled().map((d) => d.name)
  for (const n of ['PostgreSQL', 'MySQL', 'SQLite', 'ClickHouse', 'Redis']) assert.ok(names.includes(n), n)
})
