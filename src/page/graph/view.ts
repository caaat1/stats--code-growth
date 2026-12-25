import type { GraphEntry } from '../../graph/entry.ts'

import type { PageGraphNeedle } from './needle.ts'

export type PageGraphView = Readonly<{
  entry: readonly GraphEntry[]
  needle: Readonly<Pick<PageGraphNeedle, 'draw' | 'show' | 'subscribe'>>
}>
