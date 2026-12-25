import nodePath from 'node:path'

import { runGit } from '../../run.ts'

export async function findGitRootDirectory(
  startDirectory: string
): Promise<string | undefined> {
  try {
    const up = await runGit(startDirectory, 'rev-parse', '--show-cdup')
    return nodePath.resolve(startDirectory, up.trim())
  } catch {
    return undefined
  }
}
