import type { SnapshotFile } from '../../../snapshot/file.ts'
import { readSnapshotFilenameLabel } from '../../../snapshot/filename/label/read.ts'
import { subtractTotal } from '../../../total/subtract.ts'
import type { GraphEntry } from '../../entry.ts'
import { createGraphTally } from '../../tally/create.ts'

function createGraphEntry(
  { filename, snapshot }: SnapshotFile,
  added: string | undefined,
  isYearShown: boolean
): GraphEntry {
  const { test, total } = snapshot
  const commit = snapshot.commit ?? added
  return {
    ...(commit !== undefined && { commit }),
    label: readSnapshotFilenameLabel(filename, isYearShown),
    withTest: createGraphTally(total),
    ...(test !== undefined && {
      withoutTest: createGraphTally(subtractTotal(total, test)),
    }),
  }
}

export function createGraphEntryList(
  snapshotFile: readonly SnapshotFile[],
  commitByFilename: ReadonlyMap<string, string> = new Map()
): GraphEntry[] {
  const year = new Set(
    snapshotFile.map(({ filename }) => filename.split('-', 1).at(0))
  )
  return snapshotFile.map((each) =>
    createGraphEntry(each, commitByFilename.get(each.filename), year.size > 1)
  )
}
