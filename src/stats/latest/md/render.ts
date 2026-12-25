import { renderLatestMd } from '../../../latest/md/render.ts'
import type { SnapshotFile } from '../../../snapshot/file.ts'

export function renderStatsLatestMd(
  project: string,
  snapshotFile: readonly SnapshotFile[]
): string | undefined {
  const [last, previous] = snapshotFile.toReversed()
  if (last === undefined) {
    return undefined
  }
  return renderLatestMd(project, last.snapshot, previous?.snapshot)
}
