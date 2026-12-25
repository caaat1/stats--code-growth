import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import nodePath from 'node:path'
import { test } from 'node:test'

import packageJson from '../../package.json' with { type: 'json' }
import { findPageDirectory } from '../../src/page/directory/find.ts'

await test('the page loads the chart library version its types come from', async () => {
  const pageDirectory = await findPageDirectory()
  const html = await readFile(
    nodePath.join(pageDirectory, 'graph.html'),
    'utf8'
  )
  const {
    devDependencies: { 'chart.js': version },
  } = packageJson
  assert.ok(html.includes(`/npm/chart.js@${version}"`))
})
