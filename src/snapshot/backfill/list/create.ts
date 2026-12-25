import type { GitCommit } from '../../../git/commit.ts'
import type { SnapshotBackfill } from '../../backfill.ts'

const SECOND = 1000

export function createSnapshotBackfillList(
  commit: readonly GitCommit[]
): SnapshotBackfill[] {
  let last = -Infinity
  return commit.map((each) => {
    const second = Math.floor(Date.parse(each.date) / SECOND)
    last = Math.max(second, last + 1)
    return { commit: each, date: new Date(last * SECOND) }
  })
}
