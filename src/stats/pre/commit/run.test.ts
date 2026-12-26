import assert from 'node:assert/strict'
import { chmod, mkdir, readdir, writeFile } from 'node:fs/promises'
import nodePath from 'node:path'
import { test } from 'node:test'
import { pathToFileURL } from 'node:url'

import { createGitRepository } from '../../../../test/helper/git/repository/create.ts'
import { runGit } from '../../../git/run.ts'
import { message } from '../../../message.ts'
import { findPackageRootDirectory } from '../../../package/root/directory/find.ts'
import { readSnapshotFile } from '../../../snapshot/file/read.ts'
import { collectStats } from '../../collect.ts'
import { readStats } from '../../read.ts'
import { renderStats } from '../../render.ts'

import { runStatsPreCommit } from './run.ts'

const date = new Date('2026-09-27T15:12:31Z')

async function createProject(config = '{}'): Promise<string> {
  const rootDirectory = await createGitRepository({
    'README.md': 'x\n',
    'lib/a.ts': 'x\n',
    'package.json': '{}\n',
    'src/a.ts': 'x\n',
    'src/skip/a.ts': 'x\n',
    'stats/general/config.json': config,
  })
  await runGit(rootDirectory, 'add', '--all')
  await runGit(rootDirectory, 'commit', '--quiet', '-m', 'First')
  return rootDirectory
}

async function createProjectRendered(): Promise<string> {
  const rootDirectory = await createProject()
  const stats = await readStats(rootDirectory)
  await collectStats(stats, date)
  await renderStats(stats)
  await runGit(rootDirectory, 'add', '--all')
  await runGit(rootDirectory, 'commit', '--quiet', '-m', 'Add the stats')
  return rootDirectory
}

async function edit(rootDirectory: string, path: string): Promise<undefined> {
  await writeFile(nodePath.join(rootDirectory, path), 'x\ny\n')
  await runGit(rootDirectory, 'add', '--', path)
}

async function readStaged(rootDirectory: string): Promise<string[]> {
  const staged = await runGit(rootDirectory, 'diff', '--cached', '--name-only')
  return staged.split('\n').filter((each) => each !== '')
}

const later = new Date('2026-09-28T15:12:31Z')

await test('staging what is measured stages a snapshot and the generated files, nothing else', async () => {
  const rootDirectory = await createProjectRendered()
  await edit(rootDirectory, 'src/a.ts')
  await writeFile(nodePath.join(rootDirectory, 'README.md'), 'unstaged\n')
  assert.equal(
    await runStatsPreCommit(await readStats(rootDirectory), later),
    message.preCommit.snapshotTaken
  )
  assert.deepEqual(await readStaged(rootDirectory), [
    'src/a.ts',
    'stats/general/data/2026-09-28T15-12-31.json',
    'stats/general/graph.svg',
    'stats/general/graph/data.js',
    'stats/general/latest.md',
  ])
})

await test('a commit growing the code far more than its last ones is told so', async () => {
  const rootDirectory = await createProject()
  const data = nodePath.join(rootDirectory, 'stats', 'general', 'data')
  await mkdir(data)
  await Promise.all(
    Array.from({ length: 11 }, async (...[, index]) => {
      const total = { byte: 1, file: 1, line: 1 + index * 5 }
      await writeFile(
        nodePath.join(data, `2026-09-${String(index + 10)}T00-00-00.json`),
        JSON.stringify({ total })
      )
    })
  )
  await runGit(rootDirectory, 'add', '--all')
  await writeFile(nodePath.join(rootDirectory, 'src/a.ts'), 'x\n'.repeat(1300))
  await runGit(rootDirectory, 'add', '--', 'src/a.ts')
  assert.equal(
    await runStatsPreCommit(await readStats(rootDirectory), later),
    [
      message.preCommit.snapshotTaken,
      message.preCommit.growthUnusual({ line: 1250, typical: 5 }),
    ].join('\n')
  )
})

await test('the first snapshot stages the page along with it', async () => {
  const rootDirectory = await createProject()
  await edit(rootDirectory, 'src/a.ts')
  await runStatsPreCommit(await readStats(rootDirectory), later)
  assert.deepEqual(await readStaged(rootDirectory), [
    'src/a.ts',
    'stats/general/data/2026-09-28T15-12-31.json',
    'stats/general/graph.html',
    'stats/general/graph.svg',
    'stats/general/graph/data.js',
    'stats/general/graph/script.js',
    'stats/general/latest.md',
  ])
})

await test('what counts as measured comes from the config, not from a fixed src folder', async () => {
  const rootDirectory = await createProject('{ "include": ["lib"] }')
  await edit(rootDirectory, 'src/a.ts')
  assert.equal(
    await runStatsPreCommit(await readStats(rootDirectory), later),
    message.preCommit.nothingStaged
  )
  await edit(rootDirectory, 'lib/a.ts')
  assert.equal(
    await runStatsPreCommit(await readStats(rootDirectory), later),
    message.preCommit.snapshotTaken
  )
})

await test('a staged file the config excludes takes no snapshot', async () => {
  const rootDirectory = await createProject('{ "exclude": ["src/skip"] }')
  await edit(rootDirectory, 'src/skip/a.ts')
  assert.equal(
    await runStatsPreCommit(await readStats(rootDirectory), later),
    message.preCommit.nothingStaged
  )
  assert.deepEqual(await readStaged(rootDirectory), ['src/skip/a.ts'])
})

await test('a staged deletion of a measured file takes a snapshot', async () => {
  const rootDirectory = await createProjectRendered()
  await runGit(rootDirectory, 'rm', '--quiet', '--', 'src/a.ts')
  assert.equal(
    await runStatsPreCommit(await readStats(rootDirectory), later),
    message.preCommit.snapshotTaken
  )
})

await test('moving a file out of what is measured takes a snapshot', async () => {
  const rootDirectory = await createProjectRendered()
  await runGit(rootDirectory, 'mv', '--', 'src/a.ts', 'moved.ts')
  assert.equal(
    await runStatsPreCommit(await readStats(rootDirectory), later),
    message.preCommit.snapshotTaken
  )
})

await test('a commit staging nothing measured takes no snapshot', async () => {
  const rootDirectory = await createProject()
  await edit(rootDirectory, 'README.md')
  assert.equal(
    await runStatsPreCommit(await readStats(rootDirectory), later),
    message.preCommit.nothingStaged
  )
  const folder = await readdir(nodePath.join(rootDirectory, 'stats/general'))
  assert.equal(folder.includes('data'), false)
})

await test('a commit only removing a snapshot re-renders from what is left', async () => {
  const rootDirectory = await createProjectRendered()
  const stats = await readStats(rootDirectory)
  await collectStats(stats, later)
  await renderStats(stats)
  await runGit(rootDirectory, 'add', '--all')
  await runGit(rootDirectory, 'commit', '--quiet', '-m', 'Second snapshot')
  await runGit(
    rootDirectory,
    'rm',
    '--quiet',
    '--',
    'stats/general/data/2026-09-28T15-12-31.json'
  )
  assert.equal(
    await runStatsPreCommit(stats, new Date('2026-09-29T15:12:31Z')),
    message.preCommit.rendered
  )
  assert.deepEqual(await readStaged(rootDirectory), [
    'stats/general/data/2026-09-28T15-12-31.json',
    'stats/general/graph.svg',
    'stats/general/graph/data.js',
    'stats/general/latest.md',
  ])
})

const skip = message.preCommit.snapshotUnstaged('stats/general/data')

await test('an untracked snapshot in the data folder skips the step', async () => {
  const rootDirectory = await createProjectRendered()
  await edit(rootDirectory, 'src/a.ts')
  const stats = await readStats(rootDirectory)
  const snapshot = nodePath.join(
    rootDirectory,
    'stats/general/data/2026-09-30T15-12-31.json'
  )
  await writeFile(
    snapshot,
    '{ "total": { "byte": 1, "file": 1, "line": 1 } }\n'
  )
  assert.equal(await runStatsPreCommit(stats, later), skip)
  assert.deepEqual(await readStaged(rootDirectory), ['src/a.ts'])
})

await test('an unstaged change in the data folder skips the step', async () => {
  const other = await createProjectRendered()
  await edit(other, 'src/a.ts')
  await writeFile(
    nodePath.join(other, 'stats/general/data/2026-09-27T15-12-31.json'),
    '{ "total": { "byte": 2, "file": 1, "line": 1 } }\n'
  )
  assert.equal(await runStatsPreCommit(await readStats(other), later), skip)
})

async function installHook(
  rootDirectory: string,
  before = ''
): Promise<undefined> {
  const packageRootDirectory = await findPackageRootDirectory(
    import.meta.dirname
  )
  const hook = nodePath.join(rootDirectory, '.git', 'hooks', 'pre-commit')
  const node = process.execPath.replaceAll('\\', '/')
  const { href: loader } = pathToFileURL(
    nodePath.join(
      packageRootDirectory,
      'node_modules',
      'tsx',
      'dist',
      'loader.mjs'
    )
  )
  const cli = nodePath
    .join(packageRootDirectory, 'src', 'cli.ts')
    .replaceAll('\\', '/')
  const tsconfig = nodePath
    .join(packageRootDirectory, 'tsconfig.json')
    .replaceAll('\\', '/')
  await writeFile(
    hook,
    `#!/bin/sh\n${before}TSX_TSCONFIG_PATH="${tsconfig}" "${node}" --import "${loader}" "${cli}" pre-commit\n`
  )
  await chmod(hook, 0o755)
}

await test('as a real pre-commit hook it puts the snapshot in the very commit', async () => {
  const rootDirectory = await createProject()
  await installHook(rootDirectory)
  await edit(rootDirectory, 'src/a.ts')
  await runGit(rootDirectory, 'commit', '--quiet', '-m', 'Change the source')
  const committed = await runGit(
    rootDirectory,
    'show',
    '--name-only',
    '--format=',
    'HEAD'
  )
  assert.match(committed, /src\/a\.ts/v)
  assert.match(committed, /stats\/general\/data\/\d{4}-.*\.json/v)
  assert.match(committed, /stats\/general\/graph\.html/v)
  assert.equal(await runGit(rootDirectory, 'status', '--short'), '')
})

await test('as a real pre-commit hook it joins a commit of all changes', async () => {
  const rootDirectory = await createProject()
  await installHook(rootDirectory)
  await writeFile(nodePath.join(rootDirectory, 'src/a.ts'), 'x\ny\nz\n')
  await runGit(
    rootDirectory,
    'commit',
    '--quiet',
    '--all',
    '-m',
    'Change it again'
  )
  assert.match(
    await runGit(rootDirectory, 'show', '--name-only', '--format=', 'HEAD'),
    /stats\/general\/latest\.md/v
  )
})

await test('a snapshot measures what the commit holds, without the unstaged edits', async () => {
  const rootDirectory = await createProjectRendered()
  await edit(rootDirectory, 'src/a.ts')
  await writeFile(
    nodePath.join(rootDirectory, 'src/a.ts'),
    'far\nmore\nlines\nunstaged\n'
  )
  await runStatsPreCommit(await readStats(rootDirectory), later)
  const snapshot = await readSnapshotFile(
    nodePath.join(rootDirectory, 'stats/general/data')
  )
  const last = snapshot.at(-1)?.snapshot.total
  assert.equal(last?.file, 2)
  assert.equal(last.line, 3)
})

await test('as a real pre-commit hook it measures a package below the repository root', async () => {
  const rootDirectory = await createGitRepository({
    'package/a/src/a.py': 'x\n',
    'package/a/stats/general/config.json': '{}',
  })
  await installHook(rootDirectory, 'cd package/a && ')
  await runGit(rootDirectory, 'add', '--all')
  await runGit(rootDirectory, 'commit', '--quiet', '-m', 'First')
  assert.match(
    await runGit(rootDirectory, 'show', '--name-only', '--format=', 'HEAD'),
    /package\/a\/stats\/general\/data\/\d{4}-.*\.json/v
  )
  assert.equal(await runGit(rootDirectory, 'status', '--short'), '')
})
