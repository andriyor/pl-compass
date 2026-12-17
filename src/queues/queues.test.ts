import { test } from 'node:test'
import assert from 'node:assert/strict'
import { KIND_LABEL, QUEUES } from './queues.ts'

test('every queue note has a known kind, a year and the comparison fields', () => {
  assert.ok(QUEUES.length >= 10)
  for (const q of QUEUES) {
    assert.ok(q.kind in KIND_LABEL, q.id)
    assert.ok(q.year > 1990 && q.verdict && q.delivery && q.replay, q.id)
  }
  for (const n of ['Kafka', 'RabbitMQ', 'NATS', 'Redis']) assert.ok(QUEUES.some((q) => q.name === n), n)
})
