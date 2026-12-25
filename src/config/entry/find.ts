import type { Dirent } from 'node:fs'
import { glob } from 'node:fs/promises'

import type { Config } from '../../config.ts'
import { expandConfigExcludeEntry } from '../exclude/entry/expand.ts'
import { expandConfigIncludeEntry } from '../include/entry/expand.ts'

export function findConfigEntry(
  { exclude = [], include }: Config,
  rootDirectory: string
): AsyncIterable<Dirent> {
  return glob(
    include.map((each) => expandConfigIncludeEntry(each)),
    {
      cwd: rootDirectory,
      exclude: exclude.flatMap((each) => expandConfigExcludeEntry(each)),
      withFileTypes: true,
    }
  )
}
