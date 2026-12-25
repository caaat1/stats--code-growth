import { divideRatio } from '../../../ratio/divide.ts'
import type { Total } from '../../../total.ts'
import { readTotalEntry } from '../../entry/read.ts'

export function readTotalPerEntry(
  total: Total,
  dividend: number,
  decimal: number
): number | undefined {
  const entry = readTotalEntry(total)
  if (entry === undefined) {
    return undefined
  }
  return divideRatio(dividend, entry, decimal)
}
