import nodePath from 'node:path'

import { findConfigEntry } from '../../../config/entry/find.ts'
import type { Config } from '../../../config.ts'
import { readFileByteOnDisk } from '../../../file/byte/on/disk/read.ts'
import { filterFileExistingList } from '../../../file/existing/list/filter.ts'
import { writeGitTree } from '../../../git/tree/write.ts'

export async function scanByteOnDisk(
  config: Config,
  rootDirectory: string
): Promise<number> {
  const { file } = await findConfigEntry(
    config,
    rootDirectory,
    await writeGitTree(rootDirectory)
  )
  const existing = await filterFileExistingList(
    file.map(({ path }) => nodePath.join(rootDirectory, path))
  )
  const byte = await Promise.all(
    existing.map(async (each) => await readFileByteOnDisk(each))
  )
  let sum = 0
  for (const each of byte) {
    sum += each
  }
  return sum
}
