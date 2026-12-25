import { findDirectoryHolding } from '../../../directory/holding/find.ts'
import { message } from '../../../message.ts'

export async function findPackageRootDirectory(
  startDirectory: string
): Promise<string> {
  const found = await findDirectoryHolding(startDirectory, 'package.json')
  if (found === undefined) {
    throw new Error(message.problem.packageJsonMissing(startDirectory))
  }
  return found
}
