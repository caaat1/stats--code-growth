import nodePath from 'node:path'

import { globMetacharacter } from '../../../../glob/metacharacter.ts'
import type { ConfigSuggestionFolderKind } from '../kind.ts'

import { configSuggestionFolderKindSupport } from './support.ts'
import { configSuggestionFolderKindTest } from './test.ts'
import { configSuggestionFolderKindTool } from './tool.ts'

export function readConfigSuggestionFolderKind(
  path: string
): ConfigSuggestionFolderKind {
  const name = nodePath.posix.basename(path)
  if (globMetacharacter.test(name)) {
    return 'loose'
  }
  if (configSuggestionFolderKindSupport.includes(name)) {
    return 'support'
  }
  if (configSuggestionFolderKindTest.includes(name)) {
    return 'test'
  }
  if (configSuggestionFolderKindTool.includes(name)) {
    return 'tool'
  }
  return 'source'
}
