import nodePath from 'node:path'

import { writeFileText } from '../file/text/write.ts'
import type { Snapshot } from '../snapshot.ts'
import { formatSource } from '../source/format.ts'

import type { SnapshotDate } from './date.ts'
import { createSnapshotFilename } from './filename/create.ts'

const JSON_INDENT = 2

type SnapshotRequest = Readonly<{
  dataDirectory: string
  date: SnapshotDate
  rootDirectory: string
  snapshot: Snapshot
}>

export async function writeSnapshot({
  dataDirectory,
  date,
  rootDirectory,
  snapshot,
}: SnapshotRequest): Promise<undefined> {
  const path = nodePath.join(dataDirectory, createSnapshotFilename(date))
  const source = `${JSON.stringify(snapshot, undefined, JSON_INDENT)}\n`
  await writeFileText(path, await formatSource(rootDirectory, path, source))
}
