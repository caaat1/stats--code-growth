import type { Dirent } from 'node:fs'
import nodePath from 'node:path'

import { findConfigEntry } from '../config/entry/find.ts'
import { isConfigTestPath } from '../config/test/path/is.ts'
import type { Config } from '../config.ts'
import { readFileContent } from '../file/content/read.ts'
import type { Measure } from '../measure.ts'
import { addTotal } from '../total/add.ts'
import { createTotal } from '../total/create.ts'
import type { Total } from '../total.ts'

const ALLOCATION_UNIT = 4096

type Entry = Readonly<
  Pick<Dirent, 'isDirectory' | 'isFile' | 'name' | 'parentPath'>
>

async function countFile(path: string): Promise<Required<Total>> {
  const content = await readFileContent(path)
  return {
    byte: content.byteLength,
    byteAllocated:
      Math.ceil(content.byteLength / ALLOCATION_UNIT) * ALLOCATION_UNIT,
    directory: 0,
    file: 1,
    line: content.toString().split('\n').length - 1,
  }
}

async function countEntry(
  entry: Entry,
  path: string
): Promise<Required<Total>> {
  if (entry.isDirectory()) {
    return { ...createTotal(), directory: 1 }
  }
  if (entry.isFile()) {
    return await countFile(path)
  }
  return createTotal()
}

export async function scanMeasure(
  config: Config,
  rootDirectory: string
): Promise<Measure> {
  let test = createTotal()
  let total = createTotal()
  for await (const entry of findConfigEntry(config, rootDirectory)) {
    const path = nodePath.join(entry.parentPath, entry.name)
    const count = await countEntry(entry, path)
    total = addTotal(total, count)
    if (
      isConfigTestPath(
        config.test ?? [],
        nodePath.relative(rootDirectory, path)
      )
    ) {
      test = addTotal(test, count)
    }
  }
  return { test, total }
}
