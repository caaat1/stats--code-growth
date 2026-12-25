import nodePath from 'node:path'

import type { Config } from '../../../config.ts'
import { isPathWithin } from '../../../path/within/is.ts'
import { expandConfigExcludeEntry } from '../../exclude/entry/expand.ts'
import { expandConfigIncludeEntry } from '../../include/entry/expand.ts'

export function isConfigMeasuredPath(
  { exclude = [], include }: Config,
  path: string
): boolean {
  const included = include.map((each) => expandConfigIncludeEntry(each))
  const excluded = exclude.flatMap((each) => expandConfigExcludeEntry(each))
  return (
    included.some((each) => nodePath.posix.matchesGlob(path, each)) &&
    !isPathWithin(path, excluded)
  )
}
