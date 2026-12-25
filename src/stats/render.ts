import { readConfigScope } from '../config/scope/read.ts'
import { generateGraphData } from '../graph/data/generate.ts'
import { createGraphEntryList } from '../graph/entry/list/create.ts'
import { renderGraphSvg } from '../graph/svg/render.ts'
import { readSnapshotCommit } from '../snapshot/commit/read.ts'
import { readSnapshotFile } from '../snapshot/file/read.ts'
import type { SnapshotFile } from '../snapshot/file.ts'
import type { Stats } from '../stats.ts'

import { writeStatsFile } from './file/write.ts'
import { renderStatsLatestMd } from './latest/md/render.ts'
import { readStatsPage } from './page/read.ts'

async function renderGraphData(
  { config, path, project, rootDirectory }: Stats,
  snapshotFile: readonly SnapshotFile[]
): Promise<string> {
  const commit = await readSnapshotCommit(rootDirectory, path.data)
  const entry = createGraphEntryList(snapshotFile, commit)
  return generateGraphData(entry, project, readConfigScope(config))
}

export async function renderStats(stats: Stats): Promise<number> {
  const { path, project, rootDirectory } = stats
  const snapshotFile = await readSnapshotFile(path.data)
  const latestMd = renderStatsLatestMd(project, snapshotFile)
  if (latestMd === undefined) {
    return 0
  }
  const graphData = await renderGraphData(stats, snapshotFile)
  const page = await readStatsPage(path)
  await Promise.all(
    [
      { path: path.latestMd, source: latestMd },
      { path: path.graphData, source: graphData },
      { path: path.graphSvg, source: renderGraphSvg(project, snapshotFile) },
      ...page,
    ].map(async (each) => {
      await writeStatsFile(rootDirectory, each.path, each.source)
    })
  )
  return snapshotFile.length
}
