import { runGit } from '../../../../src/git/run.ts'
import { createDirectory } from '../../directory/create.ts'

export async function createGitRepository(
  file: Readonly<Record<string, string>>,
  parent?: string
): Promise<string> {
  const rootDirectory = await createDirectory(file, parent)
  await runGit(rootDirectory, 'init', '--quiet', '--initial-branch=main')
  await runGit(rootDirectory, 'config', 'user.email', 'test@example.com')
  await runGit(rootDirectory, 'config', 'user.name', 'Test')
  await runGit(rootDirectory, 'config', 'commit.gpgsign', 'false')
  return rootDirectory
}
