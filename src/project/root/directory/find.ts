import { findDirectoryHolding } from '../../../directory/holding/find.ts'
import { findGitRootDirectory } from '../../../git/root/directory/find.ts'
import { message } from '../../../message.ts'

export async function findProjectRootDirectory(
  startDirectory: string
): Promise<string> {
  const repository = await findGitRootDirectory(startDirectory)
  const found =
    (await findDirectoryHolding(startDirectory, 'package.json', repository)) ??
    repository
  if (found === undefined) {
    throw new Error(message.problem.projectRootMissing(startDirectory))
  }
  return found
}
