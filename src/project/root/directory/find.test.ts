import assert from 'node:assert/strict'
import nodePath from 'node:path'
import { test } from 'node:test'

import { createDirectory } from '../../../../test/helper/directory/create.ts'

import { findProjectRootDirectory } from './find.ts'

await test('findProjectRootDirectory finds the nearest ancestor holding package.json', async () => {
  const rootDirectory = await createDirectory({
    'other/deep/file.txt': '',
    'package.json': '{}',
    'tool/inner/deep/file.txt': '',
    'tool/inner/package.json': '{}',
  })
  assert.equal(await findProjectRootDirectory(rootDirectory), rootDirectory)
  assert.equal(
    await findProjectRootDirectory(
      nodePath.join(rootDirectory, 'other', 'deep')
    ),
    rootDirectory
  )
  assert.equal(
    await findProjectRootDirectory(
      nodePath.join(rootDirectory, 'tool', 'inner', 'deep')
    ),
    nodePath.join(rootDirectory, 'tool', 'inner')
  )
})
