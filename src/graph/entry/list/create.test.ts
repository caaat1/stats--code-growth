import assert from 'node:assert/strict'
import { test } from 'node:test'

import type { Snapshot } from '../../../snapshot.ts'

import { createGraphEntryList } from './create.ts'

const snapshot: Snapshot = {
  total: { byte: 85_945, file: 120, line: 2049 },
}

const snapshotWithDirectory: Snapshot = {
  total: { ...snapshot.total, directory: 30 },
}

await test('createGraphEntryList maps each snapshot to its labelled graph point', () => {
  assert.deepEqual(
    createGraphEntryList(
      [
        { filename: '2026-09-27T15-12-31.json', snapshot },
        {
          filename: '2026-09-28T15-12-31.json',
          snapshot: snapshotWithDirectory,
        },
      ],
      new Map([['2026-09-27T15-12-31.json', 'abc1234 Add the first file']])
    ),
    [
      {
        commit: 'abc1234 Add the first file',
        label: '09/27 15:12',
        withTest: {
          byte: 85_945,
          bytePerFile: 716,
          bytePerLine: 41.9,
          file: 120,
          line: 2049,
          linePerFile: 17.1,
        },
      },
      {
        label: '09/28 15:12',
        withTest: {
          byte: 85_945,
          bytePerEntry: 573,
          bytePerFile: 716,
          bytePerLine: 41.9,
          entry: 150,
          file: 120,
          line: 2049,
          linePerEntry: 13.7,
          linePerFile: 17.1,
        },
      },
    ]
  )
})

await test('createGraphEntryList gives a snapshot with a test tally the point without its tests', () => {
  const [entry] = createGraphEntryList([
    {
      filename: '2026-10-19T10-00-00.json',
      snapshot: {
        test: {
          byte: 945,
          byteAllocated: 8192,
          directory: 0,
          file: 20,
          line: 49,
        },
        total: {
          byte: 85_945,
          byteAllocated: 491_520,
          directory: 30,
          file: 120,
          line: 2049,
        },
      },
    },
  ])
  assert.deepEqual(entry?.withTest.file, 120)
  assert.deepEqual(entry.withoutTest, {
    byte: 85_000,
    byteAllocated: 483_328,
    bytePerEntry: 654,
    bytePerFile: 850,
    bytePerLine: 42.5,
    entry: 130,
    file: 100,
    line: 2000,
    linePerEntry: 15.4,
    linePerFile: 20,
  })
})

await test('createGraphEntryList names a snapshot by its stored commit before the commit that added its file', () => {
  const [backfilled, live] = createGraphEntryList(
    [
      {
        filename: '2026-09-27T15-12-31.json',
        snapshot: { ...snapshot, commit: 'abc1234 Add the first file' },
      },
      { filename: '2026-09-28T15-12-31.json', snapshot },
    ],
    new Map([
      ['2026-09-27T15-12-31.json', 'fed4321 Backfill the history'],
      ['2026-09-28T15-12-31.json', 'def5678 Add the second file'],
    ])
  )
  assert.equal(backfilled?.commit, 'abc1234 Add the first file')
  assert.equal(live?.commit, 'def5678 Add the second file')
})

await test('the nominal allocation reaches the graph once measured', () => {
  const total = { ...snapshotWithDirectory.total, byteAllocated: 491_520 }
  assert.equal(
    createGraphEntryList([
      { filename: '2026-09-28T15-12-31.json', snapshot: { total } },
    ]).at(0)?.withTest.byteAllocated,
    total.byteAllocated
  )
})

await test('createGraphEntryList shows the year once the snapshots span more than one', () => {
  const entry = createGraphEntryList([
    { filename: '2025-12-31T10-00-00.json', snapshot },
    { filename: '2026-01-01T10-00-00.json', snapshot },
  ])
  assert.deepEqual(
    entry.map(({ label }) => label),
    ['2025/12/31 10:00', '2026/01/01 10:00']
  )
})
