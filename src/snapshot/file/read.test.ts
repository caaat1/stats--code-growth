import assert from 'node:assert/strict'
import nodePath from 'node:path'
import { test } from 'node:test'

import { createDirectory } from '../../../test/helper/directory/create.ts'
import { message } from '../../message.ts'
import type { Snapshot } from '../../snapshot.ts'

import { readSnapshotFile } from './read.ts'

const snapshot: Snapshot = {
  total: { byte: 85_945, file: 120, line: 2049 },
}

await test('readSnapshotFile returns no snapshots for a missing data directory', async () => {
  const rootDirectory = await createDirectory({})
  assert.deepEqual(
    await readSnapshotFile(nodePath.join(rootDirectory, 'data')),
    []
  )
})

await test('readSnapshotFile reads the JSON files in filename order', async () => {
  const rootDirectory = await createDirectory({
    '2026-09-27T10-00-00.json': JSON.stringify(snapshot),
    '2026-09-28T10-00-00.json': JSON.stringify(snapshot),
    'notes.txt': 'not a snapshot',
  })
  const found = await readSnapshotFile(rootDirectory)
  assert.deepEqual(
    found.map(({ filename }) => filename),
    ['2026-09-27T10-00-00.json', '2026-09-28T10-00-00.json']
  )
  assert.deepEqual(found.at(0)?.snapshot, snapshot)
})

await test('readSnapshotFile refuses a file that is not a snapshot', async () => {
  const rootDirectory = await createDirectory({
    'a.json': '{ "total": { "byte": 1 } }',
  })
  await assert.rejects(readSnapshotFile(rootDirectory), {
    message: message.problem.snapshotMalformed(
      nodePath.join(rootDirectory, 'a.json')
    ),
  })
})
