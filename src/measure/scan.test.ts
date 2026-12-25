import assert from 'node:assert/strict'
import { rename, writeFile } from 'node:fs/promises'
import nodePath from 'node:path'
import { test } from 'node:test'

import { createDirectory } from '../../test/helper/directory/create.ts'
import { createGitRepositoryStaged } from '../../test/helper/git/repository/staged/create.ts'

import { scanMeasure } from './scan.ts'

await test('scanMeasure counts bytes, newlines, files and directories, skipping dotfiles and exclusions', async () => {
  const rootDirectory = await createGitRepositoryStaged({
    'other/c.ts': 'ignored\n',
    'src/.e.yml': 'dotfile\n',
    'src/.hidden/d.ts': 'hidden\n',
    'src/a.ts': 'x\ny\n',
    'src/skip/f.ts': 'excluded\n',
    'src/sub/b.ts': 'zé\n',
  })
  const { total } = await scanMeasure(
    { exclude: ['src/skip/**'], include: ['src'] },
    rootDirectory
  )
  assert.deepEqual(total, {
    byte: 8,
    byteAllocated: 8192,
    directory: 1,
    file: 2,
    line: 3,
  })
})

await test('scanMeasure tallies the tests apart and keeps them in the total', async () => {
  const rootDirectory = await createGitRepositoryStaged({
    'src/a.test.ts': 'x\n',
    'src/a.ts': 'x\ny\n',
    'src/fixture/b.ts': 'x\ny\nz\n',
    'src/fixtures/c.ts': 'x\n',
  })
  assert.deepEqual(
    await scanMeasure(
      { include: ['src'], test: ['**/*.test.ts', 'src/fixture'] },
      rootDirectory
    ),
    {
      test: { byte: 8, byteAllocated: 8192, directory: 1, file: 2, line: 4 },
      total: {
        byte: 14,
        byteAllocated: 16_384,
        directory: 2,
        file: 4,
        line: 7,
      },
    }
  )
  const untested = await scanMeasure({ include: ['src'] }, rootDirectory)
  assert.deepEqual(untested.test, {
    byte: 0,
    byteAllocated: 0,
    directory: 0,
    file: 0,
    line: 0,
  })
})

await test('scanMeasure allocates each file whole 4 KiB units, an empty file none', async () => {
  const size = { unit: 4096 }
  const rootDirectory = await createGitRepositoryStaged({
    'src/empty.ts': '',
    'src/exact.ts': 'x'.repeat(size.unit),
    'src/over.ts': 'x'.repeat(size.unit + 1),
  })
  const { total } = await scanMeasure({ include: ['src'] }, rootDirectory)
  assert.deepEqual(total, {
    byte: 8193,
    byteAllocated: 12_288,
    directory: 0,
    file: 3,
    line: 0,
  })
})

await test('scanMeasure reads what is staged, not what the folder holds', async () => {
  const rootDirectory = await createGitRepositoryStaged({
    'src/deleted.ts': 'x\n',
    'src/edited.ts': 'x\n',
  })
  await writeFile(nodePath.join(rootDirectory, 'src/edited.ts'), 'x\ny\nz\n')
  await writeFile(nodePath.join(rootDirectory, 'src/untracked.ts'), 'x\n')
  await rename(
    nodePath.join(rootDirectory, 'src/deleted.ts'),
    nodePath.join(rootDirectory, 'deleted.ts')
  )
  const { total } = await scanMeasure({ include: ['src'] }, rootDirectory)
  assert.deepEqual(total, {
    byte: 4,
    byteAllocated: 8192,
    directory: 0,
    file: 2,
    line: 2,
  })
})

await test('scanMeasure of a folder below the repository root takes paths from that folder', async () => {
  const repository = await createGitRepositoryStaged({
    'package/inner/src/a.ts': 'x\n',
    'src/b.ts': 'x\ny\n',
  })
  const { total } = await scanMeasure(
    { include: ['src'] },
    nodePath.join(repository, 'package/inner')
  )
  assert.equal(total.file, 1)
  assert.equal(total.line, 1)
})

await test('scanMeasure outside a repository says what failed', async () => {
  const rootDirectory = await createDirectory({ 'src/a.ts': 'x\n' })
  await assert.rejects(
    scanMeasure({ include: ['src'] }, rootDirectory),
    /not a git repository/v
  )
})
