import type { Snapshot } from '../../../snapshot.ts'
import { subtractTotal } from '../../../total/subtract.ts'
import type { Total } from '../../../total.ts'
import type { LatestMdTally } from '../tally.ts'

function readTotalWithoutTest(
  snapshot: Snapshot | undefined
): Total | undefined {
  if (snapshot?.test === undefined) {
    return undefined
  }
  return subtractTotal(snapshot.total, snapshot.test)
}

export function readLatestMdTally(
  last: Snapshot,
  previous: Snapshot | undefined
): LatestMdTally[] {
  const withoutTest = readTotalWithoutTest(last)
  if (withoutTest === undefined) {
    return [{ current: last.total, previous: previous?.total }]
  }
  return [
    { current: last.total, heading: 'with tests', previous: previous?.total },
    {
      current: withoutTest,
      heading: 'without tests',
      previous: readTotalWithoutTest(previous),
    },
  ]
}
