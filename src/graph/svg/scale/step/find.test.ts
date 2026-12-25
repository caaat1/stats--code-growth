import assert from 'node:assert/strict'
import { test } from 'node:test'

import { findGraphSvgScaleStep } from './find.ts'

await test('findGraphSvgScaleStep takes a round step that covers the count in five at most', () => {
  assert.deepEqual(
    [1, 9, 2157, 7101, 91_629, 100_000].map((max) =>
      findGraphSvgScaleStep(max)
    ),
    [1, 2, 500, 2000, 20_000, 20_000]
  )
})
