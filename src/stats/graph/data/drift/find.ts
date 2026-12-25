import { readConfigScope } from '../../../../config/scope/read.ts'
import type { Config } from '../../../../config.ts'
import { findGraphDataDrift } from '../../../../graph/data/drift/find.ts'
import { readGraphDataEntry } from '../../../../graph/data/entry/read.ts'
import { readGraphDataName } from '../../../../graph/data/name/read.ts'
import { createGraphEntryList } from '../../../../graph/entry/list/create.ts'
import { message } from '../../../../message.ts'
import type { SnapshotFile } from '../../../../snapshot/file.ts'

type StatsGraphData = Readonly<{
  config: Config
  graphData: string
  project: string
  snapshotFile: readonly SnapshotFile[]
}>

export function findStatsGraphDataDrift({
  config,
  graphData,
  project,
  snapshotFile,
}: StatsGraphData): string[] {
  const entry = createGraphEntryList(snapshotFile)
  if (graphData === '') {
    return findGraphDataDrift([], entry)
  }
  const drift = findGraphDataDrift(readGraphDataEntry(graphData), entry)
  if (readGraphDataName(graphData, 'project') !== project) {
    drift.push(message.drift.graphDataProject(project))
  }
  const scope = readConfigScope(config)
  if (readGraphDataName(graphData, 'scope') !== scope) {
    drift.push(message.drift.graphDataScope(scope))
  }
  return drift
}
