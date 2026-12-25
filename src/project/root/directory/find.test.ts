import assert from 'node:assert/strict'
import nodePath from 'node:path'
import { test } from 'node:test'

import { createDirectory } from '../../../../test/helper/directory/create.ts'
import { createGitRepository } from '../../../../test/helper/git/repository/create.ts'
import { runGit } from '../../../git/run.ts'
import { message } from '../../../message.ts'

import { findProjectRootDirectory } from './find.ts'

await test('findProjectRootDirectory takes the nearest package.json, else the repository root', async () => {
  const repository = await createGitRepository({
    'package/a/package.json': '{}',
    'package/a/src/deep/a.ts': '',
    'tool/deep/a.py': '',
  })
  const inPackage = nodePath.join(repository, 'package', 'a')
  assert.equal(
    await findProjectRootDirectory(nodePath.join(inPackage, 'src', 'deep')),
    inPackage
  )
  assert.equal(
    await findProjectRootDirectory(nodePath.join(repository, 'tool', 'deep')),
    repository
  )
  assert.equal(await findProjectRootDirectory(repository), repository)
})

await test('findProjectRootDirectory never looks above the repository', async () => {
  const outer = await createDirectory({
    'inner/src/a.py': '',
    'package.json': '{}',
  })
  const inner = nodePath.join(outer, 'inner')
  await runGit(inner, 'init', '--quiet')
  assert.equal(
    await findProjectRootDirectory(nodePath.join(inner, 'src')),
    inner
  )
})

await test('findProjectRootDirectory says so when nothing marks a root', async () => {
  const directory = await createDirectory({})
  await assert.rejects(findProjectRootDirectory(directory), {
    message: message.problem.projectRootMissing(directory),
  })
})
