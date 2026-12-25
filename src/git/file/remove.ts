import { message } from '../../message.ts'
import { runGit } from '../run.ts'

export async function removeGitFile(
  rootDirectory: string,
  path: string
): Promise<undefined> {
  try {
    await runGit(rootDirectory, 'rm', '--quiet', '--force', '--', path)
  } catch (error) {
    throw new Error(message.problem.fileUntracked(path), { cause: error })
  }
}
