import { readFileOrEmpty } from '../file/or/empty/read.ts'
import { readGraphDataName } from '../graph/data/name/read.ts'
import { renderGraphSvg } from '../graph/svg/render.ts'
import { message } from '../message.ts'
import { readSnapshotFile } from '../snapshot/file/read.ts'
import type { Stats } from '../stats.ts'

import { isStatsFileCurrent } from './file/current/is.ts'
import { findStatsGraphDataDrift } from './graph/data/drift/find.ts'
import { renderStatsLatestMd } from './latest/md/render.ts'
import { findStatsPageDrift } from './page/drift/find.ts'

function readProject({ config, project }: Stats, graphData: string): string {
  if (graphData === '') {
    return project
  }
  return config.project ?? readGraphDataName(graphData, 'project') ?? project
}

async function findLatestMdDrift(
  { path, rootDirectory }: Stats,
  latestMd: string
): Promise<string[]> {
  if (await isStatsFileCurrent(rootDirectory, path.latestMd, latestMd)) {
    return []
  }
  return [message.drift.latestMd]
}

async function findGraphSvgDrift(
  { path, rootDirectory }: Stats,
  graphSvg: string
): Promise<string[]> {
  if (await isStatsFileCurrent(rootDirectory, path.graphSvg, graphSvg)) {
    return []
  }
  return [message.drift.graphSvg]
}

export async function checkStats(stats: Stats): Promise<string[]> {
  const { config, path } = stats
  const snapshotFile = await readSnapshotFile(path.data)
  const graphData = await readFileOrEmpty(path.graphData)
  const project = readProject(stats, graphData)
  const drift = findStatsGraphDataDrift({
    config,
    graphData,
    project,
    snapshotFile,
  })
  const latestMd = renderStatsLatestMd(project, snapshotFile)
  if (latestMd === undefined) {
    return drift
  }
  return [
    ...drift,
    ...(await findGraphSvgDrift(stats, renderGraphSvg(project, snapshotFile))),
    ...(await findLatestMdDrift(stats, latestMd)),
    ...(await findStatsPageDrift(stats)),
  ]
}
