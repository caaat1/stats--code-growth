import type { GraphTally } from '../../graph/tally.ts'

type Row = Readonly<{
  decimals: number
  label: string
  read: (tally: GraphTally) => number | undefined
}>

export type PageGraphSummary = Readonly<{
  body: string
  row: readonly Row[]
}>
