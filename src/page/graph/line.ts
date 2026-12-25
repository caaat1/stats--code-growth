import type { GraphTally } from '../../graph/tally.ts'

export type PageGraphLine = Readonly<{
  axis: string
  color: string
  isDashed?: boolean
  label: string
  read: (tally: GraphTally) => number | undefined
  width?: number
}>
