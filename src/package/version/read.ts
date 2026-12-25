import nodePath from 'node:path'

import { readFileText } from '../../file/text/read.ts'
import { message } from '../../message.ts'
import { findProjectRootDirectory } from '../../project/root/directory/find.ts'
import { isRecord } from '../../record/is.ts'

export async function readPackageVersion(): Promise<string> {
  const rootDirectory = await findProjectRootDirectory(import.meta.dirname)
  const path = nodePath.join(rootDirectory, 'package.json')
  const text = await readFileText(path)
  const value: unknown = JSON.parse(text)
  if (isRecord(value) && typeof value['version'] === 'string') {
    return value['version']
  }
  throw new Error(message.problem.packageVersionMissing(path))
}
