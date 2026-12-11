import { test } from 'node:test'
import assert from 'node:assert/strict'
import { parseHash, slug } from './hash.ts'

test('section titles become link slugs', () => {
  assert.equal(slug('Separate terminal or the IDE’s?'), 'separate-terminal-or-the-ides')
  assert.equal(slug('Which one for me?'), 'which-one-for-me')
})

test('hash splits into tab and section', () => {
  assert.deepEqual(parseHash('#terminals/at-a-glance'), { tab: 'terminals', section: 'at-a-glance' })
  assert.deepEqual(parseHash('#terminals'), { tab: 'terminals', section: '' })
  assert.deepEqual(parseHash(''), { tab: '', section: '' })
})
