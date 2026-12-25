import assert from 'node:assert/strict'
import { readdir, rm } from 'node:fs/promises'
import nodePath from 'node:path'
import { test } from 'node:test'

import { createGitRepositoryStaged } from '../../test/helper/git/repository/staged/create.ts'
import { removeGitFile } from '../git/file/remove.ts'
import { runGit } from '../git/run.ts'
import type { Stats } from '../stats.ts'

import { checkStats } from './check.ts'
import { collectStats } from './collect.ts'
import { dropStats } from './drop.ts'
import { readStats } from './read.ts'
import { renderStats } from './render.ts'

async function createStats(): Promise<Stats> {
  const rootDirectory = await createGitRepositoryStaged({
    'package.json': '{}',
    'src/a.ts': 'x\n',
    'stats/general/config.json': '{}',
  })
  const stats = await readStats(rootDirectory)
  await collectStats(stats, new Date('2026-09-27T15:12:31Z'))
  await collectStats(stats, new Date('2026-09-28T15:12:31Z'))
  await renderStats(stats)
  await runGit(rootDirectory, 'add', '--all')
  await runGit(rootDirectory, 'commit', '--quiet', '-m', 'Add the stats')
  return stats
}

async function readStaged(rootDirectory: string): Promise<string[]> {
  const staged = await runGit(rootDirectory, 'diff', '--cached', '--name-only')
  return staged.split('\n').filter((each) => each !== '')
}

await test('dropStats takes a snapshot the Recycle Bin removed out of the index too', async () => {
  const stats = await createStats()
  const { rootDirectory } = stats

  await dropStats(stats, ['2026-09-27T15-12-31.json'], async (path) => {
    await rm(path)
  })

  const staged = await readStaged(rootDirectory)
  assert.ok(staged.includes('stats/general/data/2026-09-27T15-12-31.json'))
  assert.equal(
    await runGit(rootDirectory, 'diff', '--name-only', '--', 'stats'),
    ''
  )
})

await test('dropStats takes a snapshot out, re-renders and stages the result', async () => {
  const stats = await createStats()
  const { rootDirectory } = stats

  await dropStats(stats, ['2026-09-27T15-12-31.json'], async (path) => {
    await removeGitFile(rootDirectory, path)
  })

  assert.deepEqual(
    await readdir(nodePath.join(rootDirectory, 'stats/general/data')),
    ['2026-09-28T15-12-31.json']
  )
  assert.deepEqual(await checkStats(stats), [])
  assert.deepEqual(await readStaged(rootDirectory), [
    'stats/general/data/2026-09-27T15-12-31.json',
    'stats/general/graph.svg',
    'stats/general/graph/data.js',
    'stats/general/latest.md',
  ])
})
