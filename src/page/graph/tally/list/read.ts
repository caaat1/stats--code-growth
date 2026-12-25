import type { GraphEntry } from '../../../../graph/entry.ts'
import type { GraphTally } from '../../../../graph/tally.ts'

export function readPageGraphTallyList(
  entry: readonly GraphEntry[],
  isTestIncluded: boolean
): (GraphTally | undefined)[] {
  if (isTestIncluded) {
    return entry.map(({ withTest }) => withTest)
  }
  return entry.map(({ withoutTest }) => withoutTest)
}
