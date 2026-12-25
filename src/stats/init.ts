import type { ConfigSuggestion } from '../config/suggestion.ts'

export type StatsInit = Readonly<{
  config: string
  suggestion: ConfigSuggestion
}>
