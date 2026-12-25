import { formatNumber } from '../number/format.ts'

import { readTrendDirection } from './direction/read.ts'

export function formatTrend(
  current: number,
  previous = current,
  decimals = 0
): string {
  const difference = current - previous
  const direction = readTrendDirection(difference)
  if (direction === undefined) {
    return ''
  }
  const { arrow, sign } = direction
  return `${sign}${formatNumber(Math.abs(difference), decimals)} ${arrow}`
}
