import assert from 'node:assert/strict'
import nodePath from 'node:path'
import { test } from 'node:test'

import { createDirectory } from '../../test/helper/directory/create.ts'
import { findProjectRootDirectory } from '../project/root/directory/find.ts'

import { formatSource } from './format.ts'

await test('formatSource follows the style of a project with Prettier', async () => {
  const rootDirectory = await findProjectRootDirectory(import.meta.dirname)
  assert.equal(
    await formatSource(
      rootDirectory,
      nodePath.join(rootDirectory, 'x.js'),
      'const a   = "b";'
    ),
    "const a = 'b'\n"
  )
})

await test('formatSource leaves the text alone in a project without Prettier', async () => {
  const rootDirectory = await createDirectory({ 'package.json': '{}' })
  const source = 'const a   = "b";'
  assert.equal(
    await formatSource(
      rootDirectory,
      nodePath.join(rootDirectory, 'x.js'),
      source
    ),
    source
  )
})
