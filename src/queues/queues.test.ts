import { test } from 'node:test'
import assert from 'node:assert/strict'
import { KIND_LABEL, QUEUES } from './queues.ts'

test('every queue note has a known kind, a year and the comparison fields', () => {
  assert.ok(QUEUES.length >= 10)
  for (const q of QUEUES) {
    assert.ok(q.kind in KIND_LABEL, q.id)
    assert.ok(q.year > 1990 && q.verdict && q.delivery && q.replay, q.id)
    for (const a of q.also) assert.ok(a.kind in KIND_LABEL && a.kind !== q.kind && a.how, `${q.id} also ${a.kind}`)
  }
  assert.deepEqual(QUEUES.find((q) => q.id === 'kafka')?.also.map((a) => a.kind), ['pubsub', 'queue'])
  for (const n of ['Kafka', 'RabbitMQ', 'NATS', 'Redis']) assert.ok(QUEUES.some((q) => q.name === n), n)
})

test('matrix marks come from the kinds and the delivery text', async () => {
  const { deliveryMark, ORDERED, patternMark } = await import('./queues.ts')
  const by = (id: string) => QUEUES.find((q) => q.id === id)!
  assert.equal(ORDERED.length, QUEUES.length)
  assert.equal(patternMark(by('kafka'), 'log')?.level, 'main')
  assert.equal(patternMark(by('kafka'), 'queue')?.level, 'also')
  assert.equal(patternMark(by('rabbitmq'), 'queue')?.level, 'main')
  assert.equal(deliveryMark(by('kafka'), 'at-least')?.level, 'default')
  assert.equal(deliveryMark(by('kafka'), 'exactly')?.level, 'addon')
  assert.equal(deliveryMark(by('kafka'), 'at-most'), null)
  assert.equal(deliveryMark(by('nats'), 'at-most')?.level, 'default')
  assert.equal(deliveryMark(by('rabbitmq'), 'at-least')?.level, 'default')
  // Every tool shows at least one pattern and one guarantee.
  for (const q of QUEUES) {
    assert.ok((['queue', 'log', 'pubsub'] as const).some((p) => patternMark(q, p)), q.id)
    assert.ok((['at-most', 'at-least', 'exactly'] as const).some((g) => deliveryMark(q, g)), q.id)
  }
})
