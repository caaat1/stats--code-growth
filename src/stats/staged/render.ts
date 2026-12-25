import { filterFileExistingList } from '../../file/existing/list/filter.ts'
import { runGit } from '../../git/run.ts'
import type { Stats } from '../../stats.ts'
import { readStatsPathGenerated } from '../path/generated/read.ts'
import { renderStats } from '../render.ts'

export async function renderStatsStaged(
  stats: Stats,
  ...path: readonly string[]
): Promise<undefined> {
  await renderStats(stats)
  const generated = await filterFileExistingList(
    readStatsPathGenerated(stats.path)
  )
  await runGit(stats.rootDirectory, 'add', '--', ...generated, ...path)
}
