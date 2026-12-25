import { runGit } from '../../run.ts'

export async function isGitPathUnstaged(
  rootDirectory: string,
  path: string
): Promise<boolean> {
  const changed = await runGit(rootDirectory, 'diff', '--name-only', '--', path)
  const untracked = await runGit(
    rootDirectory,
    'ls-files',
    '--others',
    '--exclude-standard',
    '--',
    path
  )
  return changed !== '' || untracked !== ''
}
