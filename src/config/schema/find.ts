import nodePath from 'node:path'

import { findDirectoryHolding } from '../../directory/holding/find.ts'
import { findGitRootDirectory } from '../../git/root/directory/find.ts'

import { configSchemaFile } from './file.ts'

export async function findConfigSchema(
  rootDirectory: string,
  statsDirectory: string
): Promise<string | undefined> {
  const holding = await findDirectoryHolding(
    rootDirectory,
    configSchemaFile,
    await findGitRootDirectory(rootDirectory)
  )
  if (holding === undefined) {
    return undefined
  }
  return nodePath
    .relative(statsDirectory, nodePath.join(holding, configSchemaFile))
    .replaceAll('\\', '/')
}
