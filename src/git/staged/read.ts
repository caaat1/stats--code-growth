import { runGit } from '../run.ts'

export async function readGitStaged(rootDirectory: string): Promise<string[]> {
  const difference = await runGit(
    rootDirectory,
    'diff',
    '--cached',
    '--name-only',
    '--no-renames',
    '--relative',
    '-z'
  )
  return difference.split('\0').filter((each) => each !== '')
}
