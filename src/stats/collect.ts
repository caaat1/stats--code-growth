import type { Measure } from '../measure.ts'
import { collectSnapshot } from '../snapshot/collect.ts'
import type { SnapshotDate } from '../snapshot/date.ts'
import type { Stats } from '../stats.ts'

export async function collectStats(
  { config, path, rootDirectory }: Stats,
  date: SnapshotDate
): Promise<Measure> {
  return await collectSnapshot({
    config,
    dataDirectory: path.data,
    date,
    rootDirectory,
  })
}
