import { runGit } from '../../run.ts'

export async function readGitFileList(
  rootDirectory: string
): Promise<string[]> {
  const listing = await runGit(
    rootDirectory,
    'ls-files',
    '--cached',
    '--exclude-standard',
    '--others',
    '-z'
  )
  return listing.split('\0').filter((each) => each !== '')
}
