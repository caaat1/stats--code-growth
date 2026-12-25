import type { ConfigSuggestionFolderKind } from './folder/kind.ts'

export type ConfigSuggestionFolder = Readonly<{
  count: number
  kind: ConfigSuggestionFolderKind
  path: string
}>
