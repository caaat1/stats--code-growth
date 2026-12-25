import { configDefault } from '../default.ts'
import type { ConfigSuggestion } from '../suggestion.ts'

import type { ConfigSuggestionFolderKind } from './folder/kind.ts'
import { createConfigSuggestionFolderList } from './folder/list/create.ts'
import type { ConfigSuggestionFolder } from './folder.ts'

function readMeasuredKind(
  folder: readonly ConfigSuggestionFolder[]
): readonly ConfigSuggestionFolderKind[] {
  if (folder.some(({ kind }) => kind === 'source')) {
    return ['source', 'test']
  }
  if (folder.some(({ kind }) => kind === 'loose' || kind === 'tool')) {
    return ['loose', 'test', 'tool']
  }
  return []
}

export function createConfigSuggestion(
  path: readonly string[]
): ConfigSuggestion {
  const folder = createConfigSuggestionFolderList(path)
  const measured = readMeasuredKind(folder)
  const include = folder.filter(({ kind }) => measured.includes(kind))
  return {
    include,
    omitted: folder.filter(({ kind }) => !measured.includes(kind)),
    test: [
      ...(configDefault.test ?? []),
      ...include.filter(({ kind }) => kind === 'test').map((each) => each.path),
    ],
  }
}
