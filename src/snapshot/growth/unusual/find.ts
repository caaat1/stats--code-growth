import type { Snapshot } from '../../../snapshot.ts'
import type { SnapshotGrowthUnusual } from '../unusual.ts'

const HALF = 0.5
const LEAST_GROWTH_COUNT = 10
const LEAST_LINE = 200
const LAST_COUNT = 2
const RECENT_COUNT = 20
const TYPICAL_MULTIPLE = 10

function readGrowth(snapshot: readonly Snapshot[]): number[] {
  const line = snapshot.map(({ total }) => total.line)
  return line.slice(1).map((each, index) => each - (line.at(index) ?? 0))
}

function findTypical(growth: readonly number[]): number | undefined {
  const grown = growth
    .filter((each) => each > 0)
    .toSorted((left, right) => left - right)
  if (grown.length < LEAST_GROWTH_COUNT) {
    return undefined
  }
  return grown.at(Math.floor(grown.length * HALF))
}

export function findSnapshotGrowthUnusual(
  snapshot: readonly Snapshot[]
): SnapshotGrowthUnusual | undefined {
  const growth = readGrowth(snapshot.slice(-(RECENT_COUNT + LAST_COUNT)))
  const line = growth.at(-1) ?? 0
  const typical = findTypical(growth.slice(0, -1))
  if (
    typical === undefined ||
    line < Math.max(LEAST_LINE, typical * TYPICAL_MULTIPLE)
  ) {
    return undefined
  }
  return { line, typical }
}
