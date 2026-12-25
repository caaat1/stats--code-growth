import { graphSvgFrame } from '../frame.ts'
import type { GraphSvgScale } from '../scale.ts'

import { findGraphSvgScaleStep } from './step/find.ts'

function roundPosition(position: number): number {
  return Number(position.toFixed(1))
}

function createTick(max: number, step: number): number[] {
  return Array.from({ length: Math.ceil(max / step) + 1 })
    .keys()
    .map((index) => index * step)
    .toArray()
}

export function createGraphSvgScale(value: readonly number[]): GraphSvgScale {
  const { bottom, left, right, top } = graphSvgFrame
  const max = Math.max(1, ...value)
  const tick = createTick(max, findGraphSvgScaleStep(max))
  const highest = tick.at(-1) ?? max
  const last = value.length - 1
  const width = right - left
  return {
    readX: (index) =>
      roundPosition(right - (width * (last - index)) / Math.max(last, 1)),
    readY: (each) => roundPosition(bottom - ((bottom - top) * each) / highest),
    tick,
  }
}
