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

test('every Venn slot sits inside exactly its region, clear of the edges and of other tools', async () => {
  const { CIRCLES, PATTERN_ORDER, POS, SLOTS } = await import('./venn.ts')
  const margin = 20
  for (const [k, slots] of Object.entries(SLOTS)) {
    for (const [x, y] of slots) {
      for (const p of PATTERN_ORDER) {
        const c = CIRCLES[p]
        const d = Math.hypot(x - c.cx, y - c.cy)
        if (k.split('+').includes(p)) assert.ok(d < c.r - margin, `${k} slot ${x},${y} too close to the ${p} edge`)
        else assert.ok(d > c.r + margin, `${k} slot ${x},${y} inside ${p}`)
      }
    }
  }
  const placed = Object.values(POS)
  for (let i = 0; i < placed.length; i++)
    for (let j = i + 1; j < placed.length; j++) assert.ok(Math.hypot(placed[i][0] - placed[j][0], placed[i][1] - placed[j][1]) >= 55, `${placed[i]} and ${placed[j]} overlap`)
  assert.equal(placed.length, QUEUES.length)
})

test('the chooser’s top pick for typical projects', async () => {
  const { recommend } = await import('./recommend.ts')
  const top = (a: Parameters<typeof recommend>[0]) => recommend(a)[0].q.id
  assert.equal(top({ job: 'jobs', loss: 'no-loss', hosting: 'none', stack: 'node' }), 'graphile-worker')
  assert.equal(top({ job: 'jobs', loss: 'no-loss', hosting: 'none', stack: 'python' }), 'celery')
  assert.equal(top({ job: 'jobs', loss: 'no-loss', hosting: 'managed', stack: 'other' }), 'amazon-sqs')
  assert.equal(top({ job: 'stream', loss: 'no-repeat', hosting: 'self', stack: 'other' }), 'kafka')
  assert.equal(top({ job: 'iot', loss: 'no-loss', hosting: 'self', stack: 'other' }), 'vernemq')
  // Stack-only libraries never win for another stack.
  for (const r of recommend({ job: 'jobs', loss: 'no-loss', hosting: 'none', stack: 'python' }).slice(0, 1)) assert.notEqual(r.q.id, 'bull')
})
