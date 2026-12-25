import assert from 'node:assert/strict'
import { mkdir, rename, writeFile } from 'node:fs/promises'
import nodePath from 'node:path'
import { test } from 'node:test'
import { pathToFileURL } from 'node:url'

import { createDirectory } from '../../../test/helper/directory/create.ts'
import { createGitRepository } from '../../../test/helper/git/repository/create.ts'
import { runGit } from '../../git/run.ts'
import { message } from '../../message.ts'
import { runProcess } from '../../process/run.ts'
import { readSnapshotFile } from '../../snapshot/file/read.ts'
import { checkStats } from '../check.ts'
import { collectStats } from '../collect.ts'
import { readStats } from '../read.ts'
import { renderStats } from '../render.ts'

import { runStatsBackfill } from './run.ts'

async function commitFile(
  rootDirectory: string,
  path: string,
  content: string
): Promise<undefined> {
  const file = nodePath.join(rootDirectory, path)
  await mkdir(nodePath.dirname(file), { recursive: true })
  await writeFile(file, content)
  await runGit(rootDirectory, 'add', '--all')
  await runGit(rootDirectory, 'commit', '--quiet', '-m', `Write ${path}`)
}

async function createHistory(): Promise<string> {
  const rootDirectory = await createGitRepository({})
  await commitFile(rootDirectory, 'old/a.ts', 'x\n')
  await commitFile(rootDirectory, 'src/a.ts', 'x\n')
  await commitFile(rootDirectory, 'README.md', 'x\n')
  await commitFile(rootDirectory, 'src/deep/b.test.ts', 'x\ny\n')
  await commitFile(rootDirectory, 'stats/general/config.json', '{}')
  return rootDirectory
}

async function readPoint(rootDirectory: string): Promise<string[]> {
  const { path } = await readStats(rootDirectory)
  const file = await readSnapshotFile(path.data)
  return file.map(
    ({ snapshot: { commit = '', total } }) =>
      `${commit.replace(/^\S+ /v, '')}: ${String(total.file)} ${String(total.line)}`
  )
}

await test('runStatsBackfill adds a snapshot per commit that changed what is measured, and stages all', async () => {
  const rootDirectory = await createHistory()
  const stats = await readStats(rootDirectory)
  const { commit, earlier } = await runStatsBackfill(stats)
  assert.equal(commit.length, 2)
  assert.equal(earlier, 1)
  assert.deepEqual(await readPoint(rootDirectory), [
    'Write src/a.ts: 1 1',
    'Write src/deep/b.test.ts: 2 3',
  ])
  assert.deepEqual(await checkStats(stats), [])
  assert.equal(await runGit(rootDirectory, 'diff', '--name-only'), '')
  assert.equal(
    await runGit(rootDirectory, 'ls-files', '--others', '--exclude-standard'),
    ''
  )
})

await test('runStatsBackfill a second time adds nothing', async () => {
  const rootDirectory = await createHistory()
  const stats = await readStats(rootDirectory)
  await runStatsBackfill(stats)
  const before = await readPoint(rootDirectory)
  const { commit } = await runStatsBackfill(stats)
  assert.deepEqual(commit, [])
  assert.deepEqual(await readPoint(rootDirectory), before)
})

await test('runStatsBackfill fills only before the first snapshot', async () => {
  const rootDirectory = await createHistory()
  const stats = await readStats(rootDirectory)
  await collectStats(stats, new Date('2001-01-01T00:00:00Z'))
  await renderStats(stats)
  await runGit(rootDirectory, 'add', '--all')
  await runGit(rootDirectory, 'commit', '--quiet', '-m', 'Add the stats')
  const { commit } = await runStatsBackfill(stats)
  assert.deepEqual(commit, [])
})

await test('runStatsBackfill takes a merged branch as one step', async () => {
  const rootDirectory = await createHistory()
  await runGit(rootDirectory, 'switch', '--quiet', '--create', 'side')
  await commitFile(rootDirectory, 'src/c.ts', 'x\n')
  await commitFile(rootDirectory, 'src/d.ts', 'x\n')
  await runGit(rootDirectory, 'switch', '--quiet', 'main')
  await runGit(rootDirectory, 'merge', '--quiet', '--no-ff', '-m', 'M', 'side')
  await runStatsBackfill(await readStats(rootDirectory))
  assert.deepEqual(await readPoint(rootDirectory), [
    'Write src/a.ts: 1 1',
    'Write src/deep/b.test.ts: 2 3',
    'M: 4 5',
  ])
})

await test('runStatsBackfill measures a package below the repository root by itself', async () => {
  const repository = await createGitRepository({})
  await commitFile(repository, 'src/outside.ts', 'x\n')
  await commitFile(repository, 'package/a/src/ä b.ts', 'x\n')
  await commitFile(repository, 'package/a/stats/general/config.json', '{}')
  const rootDirectory = nodePath.join(repository, 'package', 'a')
  const { commit } = await runStatsBackfill(await readStats(rootDirectory))
  assert.equal(commit.length, 1)
  assert.deepEqual(await readPoint(rootDirectory), [
    'Write package/a/src/ä b.ts: 1 1',
  ])
})

await test('runStatsBackfill refuses while the snapshots hold unstaged changes', async () => {
  const rootDirectory = await createHistory()
  const stats = await readStats(rootDirectory)
  await collectStats(stats, new Date())
  await assert.rejects(runStatsBackfill(stats), {
    message: message.problem.snapshotUnstaged(stats.path.data),
  })
})

await test('runStatsBackfill refuses a shallow clone', async () => {
  const origin = await createHistory()
  const parent = await createDirectory({})
  const clone = nodePath.join(parent, 'clone')
  await runProcess({
    argument: [
      'clone',
      '--quiet',
      '--depth=1',
      pathToFileURL(origin).href,
      clone,
    ],
    command: 'git',
  })
  await assert.rejects(runStatsBackfill(await readStats(clone)), {
    message: message.problem.historyShallow,
  })
})

await test('runStatsBackfill passes over a commit that emptied what is measured', async () => {
  const rootDirectory = await createGitRepository({})
  await commitFile(rootDirectory, 'src/a.ts', 'x\n')
  await rename(
    nodePath.join(rootDirectory, 'src/a.ts'),
    nodePath.join(rootDirectory, 'a.ts')
  )
  await commitFile(rootDirectory, 'stats/general/config.json', '{}')
  await commitFile(rootDirectory, 'src/b.ts', 'x\ny\n')
  await runStatsBackfill(await readStats(rootDirectory))
  assert.deepEqual(await readPoint(rootDirectory), [
    'Write src/a.ts: 1 1',
    'Write src/b.ts: 1 2',
  ])
})

await test('runStatsBackfill passes over a commit holding its own snapshot, though dated after it', async () => {
  const rootDirectory = await createGitRepository({})
  await commitFile(rootDirectory, 'src/a.ts', 'x\n')
  await commitFile(rootDirectory, 'stats/general/config.json', '{}')
  const stats = await readStats(rootDirectory)
  await collectStats(stats, new Date('2999-01-01T00:00:00Z'))
  await commitFile(rootDirectory, 'src/b.ts', 'x\n')
  await runStatsBackfill(stats)
  assert.deepEqual(await readPoint(rootDirectory), [
    'Write src/a.ts: 1 1',
    ': 1 1',
  ])
})
