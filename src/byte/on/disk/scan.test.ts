import assert from 'node:assert/strict'
import { randomBytes } from 'node:crypto'
import { mkdir, writeFile } from 'node:fs/promises'
import nodePath from 'node:path'
import { test } from 'node:test'

import { createGitRepository } from '../../../../test/helper/git/repository/create.ts'
import { runGit } from '../../../git/run.ts'

import { scanByteOnDisk } from './scan.ts'

await test('scanByteOnDisk sums the blocks the files really take, in whole 512-byte units', async () => {
  const size = { block: 512, noise: 65_536 }
  const rootDirectory = await createGitRepository({})
  await mkdir(nodePath.join(rootDirectory, 'src'))
  await writeFile(
    nodePath.join(rootDirectory, 'src', 'noise.bin'),
    randomBytes(size.noise)
  )
  await runGit(rootDirectory, 'add', '--all')
  const byteOnDisk = await scanByteOnDisk({ include: ['src'] }, rootDirectory)
  assert.equal(byteOnDisk % size.block, 0)
  assert.ok(byteOnDisk >= size.noise, String(byteOnDisk))
})
