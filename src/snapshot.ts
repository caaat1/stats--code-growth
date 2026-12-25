import type { Total } from './total.ts'

export type Snapshot = Readonly<{
  commit?: string
  test?: Total
  total: Total
}>
