import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import nodePath from 'node:path'
import { test } from 'node:test'

import { createGitRepositoryStaged } from '../../test/helper/git/repository/staged/create.ts'
import { message } from '../message.ts'
import { findPackageRootDirectory } from '../package/root/directory/find.ts'

import { collectSnapshot } from './collect.ts'

const date = new Date('2026-09-27T15:12:31Z')

await test('collectSnapshot writes the snapshot it returns into a data directory it creates', async () => {
  const rootDirectory = await createGitRepositoryStaged({
    'src/a.test.ts': 'x\n',
    'src/a.ts': 'x\ny\n',
  })
  const dataDirectory = nodePath.join(rootDirectory, 'data')
  const measure = await collectSnapshot({
    config: { include: ['src'], test: ['**/*.test.ts'] },
    dataDirectory,
    date,
    rootDirectory,
  })
  assert.deepEqual(measure, {
    test: { byte: 2, byteAllocated: 4096, directory: 0, file: 1, line: 1 },
    total: { byte: 6, byteAllocated: 8192, directory: 0, file: 2, line: 3 },
  })
  const written: unknown = JSON.parse(
    await readFile(
      nodePath.join(dataDirectory, '2026-09-27T15-12-31.json'),
      'utf8'
    )
  )
  assert.deepEqual(written, measure)
})

await test('collectSnapshot refuses a config that matches no files', async () => {
  const rootDirectory = await createGitRepositoryStaged({ 'src/a.ts': 'x\n' })
  await assert.rejects(
    collectSnapshot({
      config: { include: ['missing'] },
      dataDirectory: nodePath.join(rootDirectory, 'data'),
      date: new Date(),
      rootDirectory,
    }),
    { message: message.problem.includeEmpty('["missing"]', rootDirectory) }
  )
})

await test('collectSnapshot writes in the style of a project with Prettier', async () => {
  const rootDirectory = await createGitRepositoryStaged(
    {
      '.prettierrc': '{ "tabWidth": 4 }',
      'package.json': '{}',
      'src/a.ts': 'x\n',
    },
    await findPackageRootDirectory(import.meta.dirname)
  )
  const dataDirectory = nodePath.join(rootDirectory, 'data')
  await collectSnapshot({
    config: { include: ['src'] },
    dataDirectory,
    date,
    rootDirectory,
  })
  assert.match(
    await readFile(
      nodePath.join(dataDirectory, '2026-09-27T15-12-31.json'),
      'utf8'
    ),
    /^ {4}"test": \{$/mv
  )
})
