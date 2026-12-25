import type { PageGraphAxis } from './axis.ts'
import type { PageGraphLine } from './line.ts'

export type PageGraphCard = Readonly<{
  axis: readonly PageGraphAxis[]
  canvas: string
  decimals: number
  line: readonly PageGraphLine[]
}>
