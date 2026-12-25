import assert from 'node:assert/strict'
import { randomBytes } from 'node:crypto'
import { mkdir, writeFile } from 'node:fs/promises'
import nodePath from 'node:path'
import { test } from 'node:test'

import { createDirectory } from '../../../../test/helper/directory/create.ts'

import { scanByteOnDisk } from './scan.ts'

await test('scanByteOnDisk sums the blocks the files really take, in whole 512-byte units', async () => {
  const size = { block: 512, noise: 65_536 }
  const rootDirectory = await createDirectory({})
  await mkdir(nodePath.join(rootDirectory, 'src'))
  await writeFile(
    nodePath.join(rootDirectory, 'src', 'noise.bin'),
    randomBytes(size.noise)
  )
  const byteOnDisk = await scanByteOnDisk({ include: ['src'] }, rootDirectory)
  assert.equal(byteOnDisk % size.block, 0)
  assert.ok(byteOnDisk >= size.noise, String(byteOnDisk))
})
