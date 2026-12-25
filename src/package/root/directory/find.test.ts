import assert from 'node:assert/strict'
import nodePath from 'node:path'
import { test } from 'node:test'

import { createDirectory } from '../../../../test/helper/directory/create.ts'

import { findPackageRootDirectory } from './find.ts'

await test('findPackageRootDirectory finds the nearest ancestor holding package.json', async () => {
  const rootDirectory = await createDirectory({
    'other/deep/file.txt': '',
    'package.json': '{}',
    'tool/inner/deep/file.txt': '',
    'tool/inner/package.json': '{}',
  })
  assert.equal(await findPackageRootDirectory(rootDirectory), rootDirectory)
  assert.equal(
    await findPackageRootDirectory(
      nodePath.join(rootDirectory, 'other', 'deep')
    ),
    rootDirectory
  )
  assert.equal(
    await findPackageRootDirectory(
      nodePath.join(rootDirectory, 'tool', 'inner', 'deep')
    ),
    nodePath.join(rootDirectory, 'tool', 'inner')
  )
})
