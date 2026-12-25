import assert from 'node:assert/strict'
import { appendFile, readFile, writeFile } from 'node:fs/promises'
import nodePath from 'node:path'
import { test } from 'node:test'

import { createGitRepositoryStaged } from '../../test/helper/git/repository/staged/create.ts'
import { message } from '../message.ts'
import type { Stats } from '../stats.ts'

import { checkStats } from './check.ts'
import { collectStats } from './collect.ts'
import { readStats } from './read.ts'
import { renderStats } from './render.ts'

const date = new Date('2026-09-27T15:12:31Z')

async function createRenderedStats(): Promise<Stats> {
  const stats = await readStats(
    await createGitRepositoryStaged({
      'package.json': '{}',
      'src/a.ts': 'x\ny\n',
      'stats/general/config.json': '{}',
    })
  )
  await collectStats(stats, date)
  await renderStats(stats)
  return stats
}

await test('checkStats finds nothing right after a render, and nothing without snapshots', async () => {
  assert.deepEqual(await checkStats(await createRenderedStats()), [])
  const rootDirectory = await createGitRepositoryStaged({
    'package.json': '{}',
    'stats/general/config.json': '{}',
  })
  const empty = await readStats(rootDirectory)
  assert.deepEqual(await checkStats(empty), [])
})

await test('checkStats reports a snapshot the graph data lacks', async () => {
  const stats = await createRenderedStats()
  await collectStats(stats, new Date('2026-09-28T15:12:31Z'))
  const drift = await checkStats(stats)
  assert.ok(drift.includes(message.drift.graphDataCount(1, 2)))
})

await test('checkStats reports an edited latest.md and an edited page file', async () => {
  const stats = await createRenderedStats()
  await appendFile(stats.path.latestMd, '\nedited\n')
  await appendFile(
    nodePath.join(stats.path.directory, 'graph', 'script.js'),
    '\nedited()\n'
  )
  assert.deepEqual(await checkStats(stats), [
    message.drift.latestMd,
    message.drift.page('graph/script.js'),
  ])
})

await test('checkStats finds nothing in a checkout whose folder is named otherwise', async () => {
  const stats = await createRenderedStats()
  const elsewhere = { ...stats, project: 'another-folder' }
  assert.deepEqual(await checkStats(elsewhere), [])
})

await test('checkStats holds the files to a name the config states', async () => {
  const stats = await createRenderedStats()
  const named = {
    ...stats,
    config: { ...stats.config, project: 'named' },
    project: 'named',
  }
  assert.deepEqual(await checkStats(named), [
    message.drift.graphDataProject('named'),
    message.drift.graphSvg,
    message.drift.latestMd,
  ])
  await renderStats(named)
  assert.deepEqual(await checkStats(named), [])
})

await test('checkStats reports graph data naming no project', async () => {
  const stats = await createRenderedStats()
  const graphData = await readFile(stats.path.graphData, 'utf8')
  await writeFile(
    stats.path.graphData,
    graphData.replace(`const project = "${stats.project}"\n`, '')
  )
  const drift = await checkStats(stats)
  assert.ok(drift.includes(message.drift.graphDataProject(stats.project)))
})

await test('checkStats reports graph data naming another scope', async () => {
  const stats = await createRenderedStats()
  const graphData = await readFile(stats.path.graphData, 'utf8')
  await writeFile(
    stats.path.graphData,
    graphData.replace('const scope = "src"', 'const scope = "lib"')
  )
  assert.deepEqual(await checkStats(stats), [
    message.drift.graphDataScope('src'),
  ])
})

await test('checkStats reports an edited chart, but not one checked out with Windows line ends', async () => {
  const stats = await createRenderedStats()
  const source = await readFile(stats.path.graphSvg, 'utf8')
  await writeFile(stats.path.graphSvg, source.replaceAll('\n', '\r\n'))
  assert.deepEqual(await checkStats(stats), [])
  await appendFile(stats.path.graphSvg, '<!-- edited -->')
  assert.deepEqual(await checkStats(stats), [message.drift.graphSvg])
})
