import type { Total } from '../../total.ts'

export type LatestMdRow = Readonly<{
  decimals: number
  label: string
  read: (total: Total) => number | undefined
}>
