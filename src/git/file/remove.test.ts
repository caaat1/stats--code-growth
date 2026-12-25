import assert from 'node:assert/strict'
import nodePath from 'node:path'
import { test } from 'node:test'

import { isFileExisting } from '../../file/existing/is.ts'
import { createGitRepository } from '../../../test/helper/git/repository/create.ts'
import { runGit } from '../run.ts'

import { removeGitFile } from './remove.ts'

await test('removeGitFile removes a tracked file from the tree and the index', async () => {
  const rootDirectory = await createGitRepository({ 'tracked.json': '{}\n' })
  await runGit(rootDirectory, 'add', '--', 'tracked.json')
  await runGit(rootDirectory, 'commit', '--quiet', '-m', 'Add a file')
  await removeGitFile(
    rootDirectory,
    nodePath.join(rootDirectory, 'tracked.json')
  )
  assert.equal(
    await isFileExisting(nodePath.join(rootDirectory, 'tracked.json')),
    false
  )
  assert.equal(await runGit(rootDirectory, 'ls-files'), '')
})

await test('removeGitFile refuses an untracked file and leaves it', async () => {
  const rootDirectory = await createGitRepository({ 'untracked.json': '{}\n' })
  await assert.rejects(
    removeGitFile(
      rootDirectory,
      nodePath.join(rootDirectory, 'untracked.json')
    ),
    /is not tracked by git/v
  )
  assert.ok(
    await isFileExisting(nodePath.join(rootDirectory, 'untracked.json'))
  )
})
