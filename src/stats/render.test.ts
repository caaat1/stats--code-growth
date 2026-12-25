import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import nodePath from 'node:path'
import { test } from 'node:test'

import { isFileExisting } from '../file/existing/is.ts'
import { createGitRepositoryStaged } from '../../test/helper/git/repository/staged/create.ts'
import { runGit } from '../git/run.ts'
import { readGraphDataEntry } from '../graph/data/entry/read.ts'
import { readGraphDataName } from '../graph/data/name/read.ts'
import { findPackageRootDirectory } from '../package/root/directory/find.ts'

import { checkStats } from './check.ts'
import { collectStats } from './collect.ts'
import { readStats } from './read.ts'
import { renderStats } from './render.ts'

const date = new Date('2026-09-27T15:12:31Z')

async function createProject(): Promise<string> {
  return await createGitRepositoryStaged({
    'package.json': '{}',
    'src/a.ts': 'x\ny\n',
    'stats/general/config.json': '{}',
  })
}

await test('renderStats writes nothing without snapshots', async () => {
  const stats = await readStats(await createProject())
  assert.equal(await renderStats(stats), 0)
  assert.equal(await isFileExisting(stats.path.latestMd), false)
})

await test('renderStats writes graph data naming the project by its folder', async () => {
  const rootDirectory = await createProject()
  const stats = await readStats(rootDirectory)
  await collectStats(stats, date)
  assert.equal(await renderStats(stats), 1)
  const graphData = await readFile(stats.path.graphData, 'utf8')
  assert.equal(
    readGraphDataName(graphData, 'project'),
    nodePath.basename(rootDirectory)
  )
  assert.equal(readGraphDataName(graphData, 'scope'), 'src')
  assert.equal(readGraphDataEntry(graphData).length, 1)
})

await test('renderStats writes latest.md and the page beside the graph data', async () => {
  const rootDirectory = await createProject()
  const stats = await readStats(rootDirectory)
  await collectStats(stats, date)
  await renderStats(stats)
  const latestMd = await readFile(stats.path.latestMd, 'utf8')
  assert.ok(
    latestMd.startsWith(`# ${nodePath.basename(rootDirectory)} stats\n`)
  )
  assert.ok(
    await isFileExisting(nodePath.join(stats.path.directory, 'graph.html'))
  )
  assert.ok(
    await isFileExisting(
      nodePath.join(stats.path.directory, 'graph', 'script.js')
    )
  )
})

await test('renderStats names each point by the commit that added its snapshot', async () => {
  const rootDirectory = await createGitRepositoryStaged({
    'package.json': '{}',
    'src/a.ts': 'x\n',
    'stats/general/config.json': '{}',
  })
  const stats = await readStats(rootDirectory)
  await collectStats(stats, date)
  await runGit(rootDirectory, 'add', '--all')
  await runGit(
    rootDirectory,
    'commit',
    '--quiet',
    '-m',
    'Take the first snapshot'
  )
  await renderStats(stats)
  assert.match(
    await readFile(stats.path.graphData, 'utf8'),
    /"commit":"[\da-f]+ Take the first snapshot"/v
  )
})

await test('renderStats writes every file in the style of a project with Prettier', async () => {
  const rootDirectory = await createGitRepositoryStaged(
    {
      '.prettierrc': '{ "semi": true, "tabWidth": 4 }',
      'package.json': '{}',
      'src/a.ts': 'x\n',
      'stats/general/config.json': '{}',
    },
    await findPackageRootDirectory(import.meta.dirname)
  )
  const stats = await readStats(rootDirectory)
  await collectStats(stats, date)
  await renderStats(stats)
  assert.match(
    await readFile(
      nodePath.join(stats.path.directory, 'graph', 'script.js'),
      'utf8'
    ),
    /^ {4}\/\/ src\/page\/graph\/script\.ts$/mv
  )
  assert.match(await readFile(stats.path.graphData, 'utf8'), /;$/mv)
  assert.match(
    await readFile(nodePath.join(stats.path.directory, 'graph.html'), 'utf8'),
    /^ {4}<head>$/mv
  )
  assert.deepEqual(await checkStats(stats), [])
})

await test('readStats takes the name the config states over the folder name', async () => {
  const rootDirectory = await createGitRepositoryStaged({
    'package.json': '{}',
    'stats/general/config.json': '{ "project": "named" }',
  })
  const { project } = await readStats(rootDirectory)
  assert.equal(project, 'named')
})

await test('readStats finds the project from a folder inside it, and takes another stats folder', async () => {
  const rootDirectory = await createGitRepositoryStaged({
    'metric/size/config.json': '{}',
    'src/a.ts': 'x\n',
  })
  const stats = await readStats(
    nodePath.join(rootDirectory, 'src'),
    'metric/size'
  )
  assert.equal(stats.rootDirectory, rootDirectory)
  assert.equal(
    stats.path.data,
    nodePath.join(rootDirectory, 'metric', 'size', 'data')
  )
})
