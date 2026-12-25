import { isConfigMeasuredPath } from '../../config/measured/path/is.ts'
import { isGitHistoryShallow } from '../../git/history/shallow/is.ts'
import { isGitPathUnstaged } from '../../git/path/unstaged/is.ts'
import { createMeasureTreeScan } from '../../measure/tree/scan/create.ts'
import { message } from '../../message.ts'
import { findSnapshotBackfillList } from '../../snapshot/backfill/list/find.ts'
import type { SnapshotBackfill } from '../../snapshot/backfill.ts'
import { writeSnapshot } from '../../snapshot/write.ts'
import type { Stats } from '../../stats.ts'
import type { StatsBackfill } from '../backfill.ts'
import { renderStatsStaged } from '../staged/render.ts'

async function refuseUnready({
  path,
  rootDirectory,
}: Stats): Promise<undefined> {
  if (await isGitHistoryShallow(rootDirectory)) {
    throw new Error(message.problem.historyShallow)
  }
  if (await isGitPathUnstaged(rootDirectory, path.data)) {
    throw new Error(message.problem.snapshotUnstaged(path.data))
  }
}

async function writeMeasured(
  { config, path, rootDirectory }: Stats,
  backfill: readonly SnapshotBackfill[]
): Promise<string[]> {
  const scan = createMeasureTreeScan(config, rootDirectory)
  const written = await Array.fromAsync(backfill, async ({ commit, date }) => {
    const measure = await scan(commit.tree)
    if (measure.total.file === 0) {
      return []
    }
    await writeSnapshot({
      dataDirectory: path.data,
      date,
      rootDirectory,
      snapshot: { commit: commit.name, ...measure },
    })
    return [commit.name]
  })
  return written.flat()
}

export async function runStatsBackfill(stats: Stats): Promise<StatsBackfill> {
  await refuseUnready(stats)
  const unfilled = await findSnapshotBackfillList(
    stats.rootDirectory,
    stats.path.data
  )
  const commit = await writeMeasured(
    stats,
    unfilled.filter((each) =>
      each.commit.path.some((path) => isConfigMeasuredPath(stats.config, path))
    )
  )
  if (commit.length > 0) {
    await renderStatsStaged(stats, stats.path.data)
  }
  return {
    commit,
    earlier: unfilled.findIndex((each) => each.commit.name === commit.at(0)),
  }
}
