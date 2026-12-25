import { runGit } from '../../../../../src/git/run.ts'
import { createGitRepository } from '../create.ts'

export async function createGitRepositoryStaged(
  file: Readonly<Record<string, string>>,
  parent?: string
): Promise<string> {
  const rootDirectory = await createGitRepository(file, parent)
  await runGit(rootDirectory, 'add', '--all')
  return rootDirectory
}
