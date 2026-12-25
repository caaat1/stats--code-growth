import type { GraphTally } from './tally.ts'

export type GraphEntry = Readonly<{
  commit?: string
  label: string
  withTest: GraphTally
  withoutTest?: GraphTally
}>
