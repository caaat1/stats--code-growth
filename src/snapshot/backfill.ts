import type { GitCommit } from '../git/commit.ts'

import type { SnapshotDate } from './date.ts'

export type SnapshotBackfill = Readonly<{
  commit: GitCommit
  date: SnapshotDate
}>
