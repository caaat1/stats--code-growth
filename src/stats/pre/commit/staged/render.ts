import { filterFileExistingList } from '../../../../file/existing/list/filter.ts'
import { runGit } from '../../../../git/run.ts'
import type { Stats } from '../../../../stats.ts'
import { readStatsPathGenerated } from '../../../path/generated/read.ts'
import { renderStats } from '../../../render.ts'

export async function renderStatsPreCommitStaged(
  stats: Stats,
  ...file: readonly string[]
): Promise<undefined> {
  const { path, rootDirectory } = stats
  await renderStats(stats)
  const generated = await filterFileExistingList(readStatsPathGenerated(path))
  await runGit(rootDirectory, 'add', '--', ...generated, ...file)
}
