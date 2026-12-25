import { filterFileExistingList } from '../file/existing/list/filter.ts'
import { recycleFile } from '../file/recycle.ts'
import { removeGitFile } from '../git/file/remove.ts'
import { runGit } from '../git/run.ts'
import { dropSnapshot } from '../snapshot/drop.ts'
import type { Stats } from '../stats.ts'

import { readStatsPathGenerated } from './path/generated/read.ts'
import { renderStats } from './render.ts'

type Recycle = (path: string) => Promise<undefined>

function createRecycle(rootDirectory: string): Recycle {
  if (process.platform === 'win32') {
    return recycleFile
  }
  async function recycle(path: string): Promise<undefined> {
    await removeGitFile(rootDirectory, path)
  }
  return recycle
}

export async function dropStats(
  stats: Stats,
  filename: readonly string[],
  recycle: Recycle = createRecycle(stats.rootDirectory)
): Promise<undefined> {
  const { path, rootDirectory } = stats
  const dropped = await dropSnapshot({
    dataDirectory: path.data,
    filename,
    recycle,
  })
  await runGit(
    rootDirectory,
    'rm',
    '--cached',
    '--quiet',
    '--ignore-unmatch',
    '--',
    ...dropped
  )
  await renderStats(stats)
  const generated = await filterFileExistingList(readStatsPathGenerated(path))
  await runGit(rootDirectory, 'add', '--', ...generated)
}
