import assert from 'node:assert/strict'
import nodePath from 'node:path'
import { test } from 'node:test'

import { createDirectory } from '../../../../test/helper/directory/create.ts'
import { createGitRepository } from '../../../../test/helper/git/repository/create.ts'
import { runGit } from '../../../git/run.ts'
import { statsDirectoryDefault } from '../../directory/default.ts'

import { findStatsRootDirectory } from './find.ts'

await test('findStatsRootDirectory takes the nearest stats config before any package.json', async () => {
  const repository = await createGitRepository({
    'package.json': '{}',
    'package/a/package.json': '{}',
    'package/b/package.json': '{}',
    'package/b/stats/general/config.json': '{}',
    'stats/general/config.json': '{}',
  })
  assert.equal(
    await findStatsRootDirectory(
      nodePath.join(repository, 'package', 'a'),
      statsDirectoryDefault
    ),
    repository
  )
  const configured = nodePath.join(repository, 'package', 'b')
  assert.equal(
    await findStatsRootDirectory(configured, statsDirectoryDefault),
    configured
  )
})

await test('findStatsRootDirectory falls back to the project root', async () => {
  const repository = await createGitRepository({
    'package/a/package.json': '{}',
    'stats/general/config.json': '{}',
  })
  const start = nodePath.join(repository, 'package', 'a')
  assert.equal(await findStatsRootDirectory(start, 'metric/size'), start)
  assert.equal(
    await findStatsRootDirectory(
      start,
      nodePath.join(repository, statsDirectoryDefault)
    ),
    start
  )
})

await test('findStatsRootDirectory takes no config from above the repository', async () => {
  const outer = await createDirectory({
    'inner/a.py': '',
    'stats/general/config.json': '{}',
  })
  const inner = nodePath.join(outer, 'inner')
  await runGit(inner, 'init', '--quiet')
  assert.equal(
    await findStatsRootDirectory(inner, statsDirectoryDefault),
    inner
  )
})
