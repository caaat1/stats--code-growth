import assert from 'node:assert/strict'
import { test } from 'node:test'

await test('the package exports its public functions and nothing else', async () => {
  const codebaseGrowth = await import('./index.ts')
  assert.deepEqual(Object.keys(codebaseGrowth), [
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
