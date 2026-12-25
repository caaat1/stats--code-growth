import type { Total } from '../../total.ts'

export type LatestMdTally = Readonly<{
  current: Total
  heading?: string
  previous: Total | undefined
}>
