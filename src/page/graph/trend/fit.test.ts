import assert from 'node:assert/strict'
import { test } from 'node:test'

import { fitPageGraphTrend } from './fit.ts'

function round(value: readonly (number | undefined)[]): (string | undefined)[] {
  return value.map((each) => each?.toFixed(6))
}

await test('fitPageGraphTrend gives a parabola back as it is, its gaps kept', () => {
  const parabola = [5, 4, undefined, 8, 13, undefined, 29]
  assert.deepEqual(round(fitPageGraphTrend(parabola)), round(parabola))
})

await test('fitPageGraphTrend smooths what is not a parabola by least squares', () => {
  const fitted = fitPageGraphTrend([0, 1, 0, 1, 0])
  assert.deepEqual(
    round(fitted),
    round([4 / 35, 19 / 35, 24 / 35, 19 / 35, 4 / 35])
  )
})

await test('fitPageGraphTrend leaves fewer than three points alone', () => {
  assert.deepEqual(fitPageGraphTrend([1, undefined, 3]), [1, undefined, 3])
})
