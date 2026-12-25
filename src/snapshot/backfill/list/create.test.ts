import assert from 'node:assert/strict'
import { test } from 'node:test'

import { createSnapshotBackfillList } from './create.ts'

await test('createSnapshotBackfillList dates each commit, keeping their order where dates tie or run back', () => {
  const backfill = createSnapshotBackfillList(
    [
      '2025-01-01T10:00:00+02:00',
      '2025-01-01T10:00:00+02:00',
      '2025-01-01T09:00:00+02:00',
      '2025-01-01T12:00:00+02:00',
    ].map((date) => ({ date, name: '', path: [], tree: '' }))
  )
  assert.deepEqual(
    backfill.map(({ date }) => date.toISOString()),
    [
      '2025-01-01T08:00:00.000Z',
      '2025-01-01T08:00:01.000Z',
      '2025-01-01T08:00:02.000Z',
      '2025-01-01T10:00:00.000Z',
    ]
  )
})
