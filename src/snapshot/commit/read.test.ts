import assert from 'node:assert/strict'
import { mkdir, writeFile } from 'node:fs/promises'
import nodePath from 'node:path'
import { test } from 'node:test'

import { createDirectory } from '../../../test/helper/directory/create.ts'
import { createGitRepository } from '../../../test/helper/git/repository/create.ts'
import { runGit } from '../../git/run.ts'

import { readSnapshotCommit } from './read.ts'

await test('readSnapshotCommit names the commit that added each snapshot file', async () => {
  const rootDirectory = await createGitRepository({})
  const dataDirectory = nodePath.join(rootDirectory, 'data')
  await mkdir(dataDirectory)
  await writeFile(nodePath.join(dataDirectory, 'a.json'), '{}\n')
  await runGit(
    rootDirectory,
    'add',
    '--',
    nodePath.join(dataDirectory, 'a.json')
  )
  await runGit(rootDirectory, 'commit', '--quiet', '-m', 'Add a snapshot')
  const hash = await runGit(rootDirectory, 'log', '-1', '--format=%h')
  assert.deepEqual(
    [...(await readSnapshotCommit(rootDirectory, dataDirectory))],
    [['a.json', `${hash.trim()} Add a snapshot`]]
  )
})

await test('readSnapshotCommit gives nothing outside a git checkout', async () => {
  const rootDirectory = await createDirectory({})
  assert.deepEqual(
    [
      ...(await readSnapshotCommit(
        rootDirectory,
        nodePath.join(rootDirectory, 'data')
      )),
    ],
    []
  )
})
