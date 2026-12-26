import assert from 'node:assert/strict'
import { test } from 'node:test'

import type { Snapshot } from '../../../snapshot.ts'

import { findSnapshotGrowthUnusual } from './find.ts'

function find(
  ...growth: readonly number[]
): ReturnType<typeof findSnapshotGrowthUnusual> {
  let line = 1000
  const snapshot: Snapshot[] = [{ total: { byte: 1, file: 1, line } }]
  for (const each of growth) {
    line += each
    snapshot.push({ total: { byte: 1, file: 1, line } })
  }
  return findSnapshotGrowthUnusual(snapshot)
}

function repeat(growth: number, count: number): number[] {
  return Array.from({ length: count }, () => growth)
}

await test('findSnapshotGrowthUnusual finds a step of ten times the typical one', () => {
  assert.deepEqual(find(...repeat(30, 10), 300), { line: 300, typical: 30 })
  assert.equal(find(...repeat(30, 10), 299), undefined)
})

await test('findSnapshotGrowthUnusual passes over a step below 200 lines', () => {
  assert.equal(find(...repeat(2, 10), 199), undefined)
  assert.deepEqual(find(...repeat(2, 10), 200), { line: 200, typical: 2 })
})

await test('findSnapshotGrowthUnusual knows nothing typical before ten steps that grew', () => {
  assert.equal(find(...repeat(30, 9), ...repeat(0, 5), 5000), undefined)
  assert.equal(findSnapshotGrowthUnusual([]), undefined)
  assert.equal(find(), undefined)
})

await test('findSnapshotGrowthUnusual compares with the last twenty steps alone', () => {
  assert.deepEqual(find(...repeat(900, 40), ...repeat(20, 20), 900), {
    line: 900,
    typical: 20,
  })
})

await test('findSnapshotGrowthUnusual takes shrinking for no growth', () => {
  assert.equal(find(...repeat(30, 12), -290), undefined)
})
