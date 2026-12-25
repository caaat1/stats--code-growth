import assert from 'node:assert/strict'
import { test } from 'node:test'

await test('the package exports its public functions and nothing else', async () => {
  const codeGrowth = await import('./index.ts')
  assert.deepEqual(Object.keys(codeGrowth), [
    'checkStats',
    'collectStats',
    'dropStats',
    'readSnapshotFile',
    'readStats',
    'renderStats',
    'runStatsPreCommit',
    'scanMeasure',
  ])
})
