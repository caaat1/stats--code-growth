import type { Dirent } from 'node:fs'
import nodePath from 'node:path'

import { findConfigEntry } from '../../../config/entry/find.ts'
import type { Config } from '../../../config.ts'
import { readFileByteOnDisk } from '../../../file/byte/on/disk/read.ts'

type Entry = Readonly<Pick<Dirent, 'isFile' | 'name' | 'parentPath'>>

async function readByte(entry: Entry): Promise<number> {
  if (!entry.isFile()) {
    return 0
  }
  return await readFileByteOnDisk(nodePath.join(entry.parentPath, entry.name))
}

export async function scanByteOnDisk(
  config: Config,
  rootDirectory: string
): Promise<number> {
  let sum = 0
  for await (const entry of findConfigEntry(config, rootDirectory)) {
    const byte = await readByte(entry)
    sum += byte
  }
  return sum
}
