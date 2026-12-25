import type { TrendDirection } from '../direction.ts'

const DOWN = { arrow: '▼', name: 'down', sign: '−' }
const UP = { arrow: '▲', name: 'up', sign: '+' }

export function readTrendDirection(
  difference: number
): TrendDirection | undefined {
  if (difference > 0) {
    return UP
  }
  if (difference < 0) {
    return DOWN
  }
  return undefined
}
