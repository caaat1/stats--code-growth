import nodePath from 'node:path'

import { findPackageRootDirectory } from '../../package/root/directory/find.ts'

export async function findPageDirectory(): Promise<string> {
  const rootDirectory = await findPackageRootDirectory(import.meta.dirname)
  return nodePath.join(rootDirectory, 'dist', 'page')
}
