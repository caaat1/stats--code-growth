import nodePath from 'node:path'

import type { Config } from '../../../config.ts'
import { expandConfigExcludeEntry } from '../../exclude/entry/expand.ts'
import { expandConfigIncludeEntry } from '../../include/entry/expand.ts'

function isMatching(path: string, pattern: readonly string[]): boolean {
  return pattern.some((each) => nodePath.posix.matchesGlob(path, each))
}

export function isConfigMeasuredPath(
  { exclude = [], include }: Config,
  path: string
): boolean {
  const included = include.map((each) => expandConfigIncludeEntry(each))
  const excluded = exclude.flatMap((each) => expandConfigExcludeEntry(each))
  return isMatching(path, included) && !isMatching(path, excluded)
}
