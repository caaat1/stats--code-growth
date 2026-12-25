import nodePath from 'node:path'

import { findProjectRootDirectory } from '../../project/root/directory/find.ts'

export async function findPageDirectory(): Promise<string> {
  const rootDirectory = await findProjectRootDirectory(import.meta.dirname)
  return nodePath.join(rootDirectory, 'dist', 'page')
}
