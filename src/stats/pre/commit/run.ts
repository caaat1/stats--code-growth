import nodePath from 'node:path'

import { isConfigMeasuredPath } from '../../../config/measured/path/is.ts'
import { isGitPathUnstaged } from '../../../git/path/unstaged/is.ts'
import { readGitStaged } from '../../../git/staged/read.ts'
import { message } from '../../../message.ts'
import type { SnapshotDate } from '../../../snapshot/date.ts'
import { createSnapshotFilename } from '../../../snapshot/filename/create.ts'
import type { Stats } from '../../../stats.ts'
import { collectStats } from '../../collect.ts'

import { renderStatsPreCommitStaged } from './staged/render.ts'

async function takeSnapshot(
  stats: Stats,
  date: SnapshotDate
): Promise<undefined> {
  await collectStats(stats, date)
  const filename = createSnapshotFilename(date)
  await renderStatsPreCommitStaged(
    stats,
    nodePath.join(stats.path.data, filename)
  )
}

async function renderStaged(
  stats: Stats,
  date: SnapshotDate,
  data: string
): Promise<string> {
  const staged = await readGitStaged(stats.rootDirectory)
  if (staged.some((each) => isConfigMeasuredPath(stats.config, each))) {
    await takeSnapshot(stats, date)
    return message.preCommit.snapshotTaken
  }
  if (staged.some((each) => each.startsWith(`${data}/`))) {
    await renderStatsPreCommitStaged(stats)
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
