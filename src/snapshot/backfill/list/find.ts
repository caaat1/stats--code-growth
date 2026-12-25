import nodePath from 'node:path'

import { readGitCommitList } from '../../../git/commit/list/read.ts'
import type { SnapshotBackfill } from '../../backfill.ts'
import { readSnapshotFile } from '../../file/read.ts'
import { createSnapshotFilename } from '../../filename/create.ts'

import { createSnapshotBackfillList } from './create.ts'

export async function findSnapshotBackfillList(
  rootDirectory: string,
  dataDirectory: string
): Promise<SnapshotBackfill[]> {
  const [first] = await readSnapshotFile(dataDirectory)
  const data = nodePath
    .relative(rootDirectory, dataDirectory)
    .replaceAll('\\', '/')
  const backfill = createSnapshotBackfillList(
    await readGitCommitList(rootDirectory)
  )
  return backfill.filter(
    ({ commit, date }) =>
      first === undefined ||
      (createSnapshotFilename(date) < first.filename &&
        !commit.path.includes(`${data}/${first.filename}`))
  )
}
