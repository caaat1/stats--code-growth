import assert from 'node:assert/strict'
import { test } from 'node:test'

import { createDirectory } from '../../test/helper/directory/create.ts'
import { findProjectRootDirectory } from '../project/root/directory/find.ts'

import { loadPrettier } from './load.ts'

await test('loadPrettier finds a project with Prettier installed', async () => {
  const prettier = loadPrettier(
    await findProjectRootDirectory(import.meta.dirname)
  )
  assert.equal(
    await prettier?.format('const a   = 1', { parser: 'babel' }),
    'const a = 1;\n'
  )
})

await test('loadPrettier gives nothing for a project without it', async () => {
  assert.equal(
    loadPrettier(await createDirectory({ 'package.json': '{}' })),
    undefined
  )
})
