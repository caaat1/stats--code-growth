import assert from 'node:assert/strict'
import { rm } from 'node:fs/promises'
import nodePath from 'node:path'
import { test } from 'node:test'

import { createDirectory } from '../../test/helper/directory/create.ts'
import { message } from '../message.ts'

import { dropSnapshot } from './drop.ts'

await test('dropSnapshot recycles the named snapshots of data/ and refuses unknown ones', async () => {
  const rootDirectory = await createDirectory({
    'data/2026-10-06T15-34-17.json': '{}',
    'data/2026-10-07T09-00-00.json': '{}',
  })
  const dataDirectory = nodePath.join(rootDirectory, 'data')
  const recycled: string[] = []
  async function recycle(path: string): Promise<undefined> {
    await rm(path)
    recycled.push(path)
  }
  assert.deepEqual(
    await dropSnapshot({
      dataDirectory,
      filename: ['stats/general/data/2026-10-06T15-34-17.json'],
      recycle,
    }),
    [nodePath.join(dataDirectory, '2026-10-06T15-34-17.json')]
  )
  assert.deepEqual(recycled, [
    nodePath.join(dataDirectory, '2026-10-06T15-34-17.json'),
  ])
  await assert.rejects(
    dropSnapshot({
      dataDirectory,
      filename: ['2026-01-01T00-00-00.json'],
      recycle,
    }),
    {
      message: message.problem.snapshotUnknown(
        nodePath.join(dataDirectory, '2026-01-01T00-00-00.json')
      ),
    }
  )
  assert.equal(recycled.length, 1)
})
