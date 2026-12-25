import assert from 'node:assert/strict'
import { test } from 'node:test'

import { message } from '../../../message.ts'
import type { Snapshot } from '../../../snapshot.ts'
import { createGraphEntryList } from '../../entry/list/create.ts'
import { readGraphDataEntry } from '../entry/read.ts'

import { findGraphDataDrift } from './find.ts'

const snapshot: Snapshot = {
  total: { byte: 85_945, directory: 30, file: 120, line: 2049 },
}

await test('findGraphDataDrift compares the graph data with data/, the commit aside', () => {
  const expected = createGraphEntryList([
    { filename: '2026-10-10T15-00-10.json', snapshot },
  ])
  const written = readGraphDataEntry(
    `const raw = ${JSON.stringify(
      expected.map((entry) => ({ ...entry, commit: 'abc1234 Some commit' }))
    )}\n`
  )
  assert.deepEqual(findGraphDataDrift(written, expected), [])
  assert.deepEqual(findGraphDataDrift([], expected), [
    message.drift.graphDataCount(0, 1),
  ])
  assert.deepEqual(
    findGraphDataDrift(
      [
        {
          ...expected.at(0),
          withTest: { ...expected.at(0)?.withTest, line: 11 },
        },
      ],
      expected
    ),
    ['graph/data.js differs from data/ at 10/10 15:00']
  )
})
