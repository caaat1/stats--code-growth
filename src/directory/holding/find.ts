import nodePath from 'node:path'

import { isFileExisting } from '../../file/existing/is.ts'

export async function findDirectoryHolding(
  startDirectory: string,
  file: string,
  topDirectory?: string
): Promise<string | undefined> {
  if (await isFileExisting(nodePath.join(startDirectory, file))) {
    return startDirectory
  }
  const parent = nodePath.dirname(startDirectory)
  if (parent === startDirectory || startDirectory === topDirectory) {
    return undefined
  }
  return await findDirectoryHolding(parent, file, topDirectory)
}
