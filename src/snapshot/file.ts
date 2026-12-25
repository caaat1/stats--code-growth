import type { Snapshot } from '../snapshot.ts'

export type SnapshotFile = Readonly<{
  filename: string
  snapshot: Snapshot
}>
