import nodePath from 'node:path'

import { isFileExisting } from '../../../file/existing/is.ts'
import { message } from '../../../message.ts'

async function findAbove(directory: string): Promise<string | undefined> {
  if (await isFileExisting(nodePath.join(directory, 'package.json'))) {
    return directory
  }
  const parent = nodePath.dirname(directory)
  if (parent === directory) {
    return undefined
  }
  return await findAbove(parent)
}

export async function findProjectRootDirectory(
  startDirectory: string
): Promise<string> {
  const found = await findAbove(startDirectory)
  if (found === undefined) {
    throw new Error(message.problem.packageJsonMissing(startDirectory))
  }
  return found
}
