import type { GraphEntry } from '../../graph/entry.ts'

declare const project: string
declare const raw: readonly GraphEntry[]
declare const scope: string

export const pageGraphData = { entry: raw, project, scope }
