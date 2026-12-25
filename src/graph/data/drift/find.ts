import { isDeepStrictEqual } from 'node:util'

import { message } from '../../../message.ts'
import { isRecord } from '../../../record/is.ts'
import type { GraphEntry } from '../../entry.ts'

function isSamePoint(written: unknown, expected: GraphEntry): boolean {
  if (!isRecord(written)) {
    return false
  }
  const point = structuredClone({ ...written, commit: undefined })
  return isDeepStrictEqual(point, { ...expected, commit: undefined })
}

export function findGraphDataDrift(
  written: readonly unknown[],
  expected: readonly GraphEntry[]
): string[] {
  if (written.length !== expected.length) {
    return [message.drift.graphDataCount(written.length, expected.length)]
  }
  return expected
    .entries()
    .filter(([index, entry]) => !isSamePoint(written.at(index), entry))
    .map(([, entry]) => message.drift.graphDataAt(entry.label))
    .toArray()
}
