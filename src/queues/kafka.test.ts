import { test } from 'node:test'
import assert from 'node:assert/strict'
import { consumerOf, KEYS, leaderOf, partitionOf, PARTITIONS } from './kafka.ts'


test('the demo keys reach every partition, and a key always lands on the same one', () => {
  assert.deepEqual(new Set(KEYS.map(partitionOf)).size, PARTITIONS)
  assert.equal(partitionOf('ann'), partitionOf('ann'))
})

test('a group never gives one partition to two consumers', () => {
  for (let n = 1; n <= 4; n++) for (let p = 0; p < PARTITIONS; p++) assert.ok(consumerOf(p, n) < n)
})

test('a follower takes over when the leader is down; both down means offline', () => {
  assert.equal(leaderOf(0, new Set()), 1)
  assert.equal(leaderOf(0, new Set([1])), 2)
  assert.equal(leaderOf(0, new Set([1, 2])), null)
})
