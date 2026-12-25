import { runGit } from '../../git/run.ts'

import { snapshotCommitLogMarker } from './log/marker.ts'
import { parseSnapshotCommitLog } from './log/parse.ts'

export async function readSnapshotCommit(
  rootDirectory: string,
  dataDirectory: string
): Promise<Map<string, string>> {
  try {
    return parseSnapshotCommitLog(
      await runGit(
        rootDirectory,
        'log',
        '--diff-filter=A',
        '--name-only',
        `--format=${snapshotCommitLogMarker}%h %s`,
        '--',
        dataDirectory
      )
    )
  } catch {
    return new Map()
  }
}
