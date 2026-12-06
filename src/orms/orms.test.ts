import { test } from 'node:test'
import assert from 'node:assert/strict'
import { FW } from '../frameworks/frameworks.ts'
import { LANGS } from '../languages/languages.ts'
import { ORM, ORMS, ORM_GROUPS, PART_OF, abstraction, databases, safety, usedBy } from './orms.ts'

test('every synced ORM uses a known language and lands in exactly one group', () => {
  for (const o of ORMS) {
    assert.ok(LANGS[o.lang], o.id)
    assert.equal(ORM_GROUPS.filter((g) => g.ids.includes(o.id)).length, 1, o.id)
  }
})

test('every ORM maps to an abstraction column and a type-safety step', () => {
  for (const o of ORMS) {
    assert.ok(abstraction(o) >= 0, `${o.id}: kind "${o.kind}", pattern "${o.pattern}"`)
    assert.ok(safety(o) >= 0, `${o.id}: typings "${o.features.typings}"`)
  }
})

test('the spectrum puts SQL-first tools after ORMs', () => {
  assert.equal(abstraction(ORM['django-orm']), 0)
  assert.equal(abstraction(ORM.sqlalchemy), 1)
  assert.equal(abstraction(ORM.prisma), 2)
  assert.equal(abstraction(ORM.kysely), 3)
  assert.equal(abstraction(ORM.sqlc), 4)
})

test('database lists resolve, including "same as" references', () => {
  for (const o of ORMS) assert.ok(databases(o).dbs.size > 0, `${o.id}: "${o.databases}"`)
  assert.deepEqual([...databases(ORM.sqlmodel).dbs].sort(), [...databases(ORM.sqlalchemy).dbs].sort())
  assert.deepEqual([...databases(ORM.mongoose).dbs], ['MongoDB'])
})

test('framework links point at real frameworks', () => {
  for (const id of Object.values(PART_OF)) assert.ok(FW[id], id)
  assert.ok(usedBy(ORM.typeorm).includes('nest'))
  assert.ok(usedBy(ORM.gorm).includes('gin'))
})
