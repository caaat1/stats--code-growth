import nodePath from 'node:path'

import { filterFileExistingList } from '../file/existing/list/filter.ts'
import { message } from '../message.ts'

type SnapshotDrop = Readonly<{
  dataDirectory: string
  filename: readonly string[]
  recycle: (path: string) => Promise<undefined>
}>

export async function dropSnapshot({
  dataDirectory,
  filename,
  recycle,
}: SnapshotDrop): Promise<string[]> {
  const path = filename.map((each) =>
    nodePath.join(dataDirectory, nodePath.basename(each))
  )
  const existing = await filterFileExistingList(
    path.filter((each) => each.endsWith('.json'))
  )
  const missing = path.filter((each) => !existing.includes(each))
  if (missing.length > 0) {
    throw new Error(message.problem.snapshotUnknown(missing.join(', ')))
  }
  return await Array.fromAsync(path, async (each) => {
    await recycle(each)
    return each
  })
}
