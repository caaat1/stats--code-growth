import assert from 'node:assert/strict'
import { test } from 'node:test'

import type { Snapshot } from '../../snapshot.ts'
import { createGraphEntryList } from '../entry/list/create.ts'

import { findGraphDataDrift } from './drift/find.ts'
import { readGraphDataEntry } from './entry/read.ts'
import { generateGraphData } from './generate.ts'
import { readGraphDataName } from './name/read.ts'

const snapshot: Snapshot = {
  total: { byte: 85_945, directory: 30, file: 120, line: 2049 },
}

await test('generateGraphData names the project and the scope beside the graph points', () => {
  const entries = createGraphEntryList([
    { filename: '2026-10-10T15-00-10.json', snapshot },
  ])
  const source = generateGraphData(entries, 'some-project', 'src, lib')
  assert.equal(readGraphDataName(source, 'project'), 'some-project')
  assert.equal(readGraphDataName(source, 'scope'), 'src, lib')
  assert.deepEqual(findGraphDataDrift(readGraphDataEntry(source), entries), [])
  assert.equal(readGraphDataName('const raw = []\n', 'project'), undefined)
  assert.equal(readGraphDataName('const raw = []\n', 'scope'), undefined)
})
