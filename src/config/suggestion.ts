import type { ConfigSuggestionFolder } from './suggestion/folder.ts'

export type ConfigSuggestion = Readonly<{
  include: readonly ConfigSuggestionFolder[]
  omitted: readonly ConfigSuggestionFolder[]
  test: readonly string[]
}>
