import nodePath from 'node:path'

import { readConfig } from '../config/read.ts'
import { findProjectRootDirectory } from '../project/root/directory/find.ts'
import type { Stats } from '../stats.ts'

import { statsDirectoryDefault } from './directory/default.ts'
import { createStatsPath } from './path/create.ts'

export async function readStats(
  cwd: string,
  directory: string = statsDirectoryDefault
): Promise<Stats> {
  const rootDirectory = await findProjectRootDirectory(cwd)
  const path = createStatsPath(nodePath.resolve(rootDirectory, directory))
  const config = await readConfig(path.config)
  return {
    config,
    path,
    project: config.project ?? nodePath.basename(rootDirectory),
    rootDirectory,
  }
}
