import type { GraphTally } from '../../../../graph/tally.ts'
import { pageGraphSummaryList } from '../list.ts'
import { renderPageGraphSummary } from '../render.ts'

export function renderPageGraphSummaryList(
  tally: readonly (GraphTally | undefined)[]
): undefined {
  for (const each of pageGraphSummaryList) {
    renderPageGraphSummary(each, tally)
  }
}
