import nodePath from 'node:path'

import { findDirectoryHolding } from '../../../directory/holding/find.ts'
import { findGitRootDirectory } from '../../../git/root/directory/find.ts'
import { findProjectRootDirectory } from '../../../project/root/directory/find.ts'
import { createStatsPath } from '../../path/create.ts'

async function findConfigured(
  startDirectory: string,
  statsDirectory: string
): Promise<string | undefined> {
  if (nodePath.isAbsolute(statsDirectory)) {
    return undefined
  }
  return await findDirectoryHolding(
    startDirectory,
    createStatsPath(statsDirectory).config,
    await findGitRootDirectory(startDirectory)
  )
}

export async function findStatsRootDirectory(
  startDirectory: string,
  statsDirectory: string
): Promise<string> {
  return (
    (await findConfigured(startDirectory, statsDirectory)) ??
    (await findProjectRootDirectory(startDirectory))
  )
}
