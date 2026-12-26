import nodePath from 'node:path'

import { isConfigMeasuredPath } from '../../../config/measured/path/is.ts'
import { isGitPathUnstaged } from '../../../git/path/unstaged/is.ts'
import { readGitStaged } from '../../../git/staged/read.ts'
import { message } from '../../../message.ts'
import type { SnapshotDate } from '../../../snapshot/date.ts'
import { readSnapshotFile } from '../../../snapshot/file/read.ts'
import { createSnapshotFilename } from '../../../snapshot/filename/create.ts'
import { findSnapshotGrowthUnusual } from '../../../snapshot/growth/unusual/find.ts'
import type { Stats } from '../../../stats.ts'
import { collectStats } from '../../collect.ts'
import { renderStatsStaged } from '../../staged/render.ts'

async function describeUnusual({ path }: Stats): Promise<string[]> {
  const snapshotFile = await readSnapshotFile(path.data)
  const unusual = findSnapshotGrowthUnusual(
    snapshotFile.map(({ snapshot }) => snapshot)
  )
  if (unusual === undefined) {
    return []
  }
  return [message.preCommit.growthUnusual(unusual)]
}

async function takeSnapshot(stats: Stats, date: SnapshotDate): Promise<string> {
  await collectStats(stats, date)
  const filename = createSnapshotFilename(date)
  await renderStatsStaged(stats, nodePath.join(stats.path.data, filename))
  return [
    message.preCommit.snapshotTaken,
    ...(await describeUnusual(stats)),
  ].join('\n')
}

async function renderStaged(
  stats: Stats,
  date: SnapshotDate,
  data: string
): Promise<string> {
  const staged = await readGitStaged(stats.rootDirectory)
  if (staged.some((each) => isConfigMeasuredPath(stats.config, each))) {
    return await takeSnapshot(stats, date)
  }
  if (staged.some((each) => each.startsWith(`${data}/`))) {
    await renderStatsStaged(stats)
    return message.preCommit.rendered
  }
  return message.preCommit.nothingStaged
}

export async function runStatsPreCommit(
  stats: Stats,
  date: SnapshotDate
): Promise<string> {
  const { path, rootDirectory } = stats
  const data = nodePath.relative(rootDirectory, path.data).replaceAll('\\', '/')
  if (await isGitPathUnstaged(rootDirectory, path.data)) {
    return message.preCommit.snapshotUnstaged(data)
  }
  return await renderStaged(stats, date, data)
}
