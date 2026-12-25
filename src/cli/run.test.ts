import assert from 'node:assert/strict'
import { readdir } from 'node:fs/promises'
import nodePath from 'node:path'
import { test } from 'node:test'

import { isFileExisting } from '../file/existing/is.ts'
import { createDirectory } from '../../test/helper/directory/create.ts'
import { createGitRepository } from '../../test/helper/git/repository/create.ts'
import { createGitRepositoryStaged } from '../../test/helper/git/repository/staged/create.ts'
import { runGit } from '../git/run.ts'
import { message } from '../message.ts'

import { runCli } from './run.ts'

async function createProject(): Promise<string> {
  return await createGitRepositoryStaged({
    'package.json': '{}',
    'src/a.ts': 'x\ny\n',
    'stats/general/config.json': '{}',
  })
}

async function runCapturing(
  argument: readonly string[],
  cwd: string
): Promise<Readonly<{ code: number; line: readonly string[] }>> {
  const line: string[] = []
  function capture(text: string): undefined {
    line.push(text)
  }
  const code = await runCli(argument, cwd, {
    line: capture,
    problem: capture,
  })
  return { code, line }
}

await test('a bare run takes a snapshot and renders, printing the page path', async () => {
  const rootDirectory = await createProject()
  const { code, line } = await runCapturing([], rootDirectory)
  assert.equal(code, 0)
  const snapshot = await readdir(
    nodePath.join(rootDirectory, 'stats/general/data')
  )
  assert.equal(snapshot.length, 1)
  assert.ok(
    await isFileExisting(
      nodePath.join(rootDirectory, 'stats/general/graph.html')
    )
  )
  assert.ok(
    (line.at(-1) ?? '').includes(
      nodePath.join(rootDirectory, 'stats/general/graph.html')
    )
  )
})

await test('collect only snapshots, and render only renders', async () => {
  const rootDirectory = await createProject()
  const collected = await runCapturing(['collect'], rootDirectory)
  assert.equal(collected.code, 0)
  assert.equal(
    await isFileExisting(
      nodePath.join(rootDirectory, 'stats/general/graph.html')
    ),
    false
  )
  const rendered = await runCapturing(['render'], rootDirectory)
  assert.equal(rendered.code, 0)
  assert.ok(
    await isFileExisting(
      nodePath.join(rootDirectory, 'stats/general/graph.html')
    )
  )
  const snapshot = await readdir(
    nodePath.join(rootDirectory, 'stats/general/data')
  )
  assert.equal(snapshot.length, 1)
})

await test('render without snapshots warns and succeeds', async () => {
  const rootDirectory = await createProject()
  const { code, line } = await runCapturing(['render'], rootDirectory)
  assert.equal(code, 0)
  const data = nodePath.join(rootDirectory, 'stats/general/data')
  assert.deepEqual(line, [message.output.renderEmpty(data)])
})

await test('check exits 0 when the page matches and 1 with what differs when it does not', async () => {
  const rootDirectory = await createProject()
  await runCapturing([], rootDirectory)
  const matching = await runCapturing(['check'], rootDirectory)
  assert.equal(matching.code, 0)
  const other = await createProject()
  await runCapturing(['collect'], other)
  const { code, line } = await runCapturing(['check'], other)
  assert.equal(code, 1)
  assert.ok(line.includes(message.drift.graphDataCount(0, 1)))
})

await test('--dir keeps the stats in another folder', async () => {
  const rootDirectory = await createGitRepositoryStaged({
    'metric/size/config.json': '{}',
    'src/a.ts': 'x\n',
  })
  await runCapturing(['--dir', 'metric/size'], rootDirectory)
  assert.ok(
    await isFileExisting(nodePath.join(rootDirectory, 'metric/size/graph.html'))
  )
  assert.equal(
    await isFileExisting(nodePath.join(rootDirectory, 'stats')),
    false
  )
})

await test('help and version print and succeed, a bad command exits 1 with why', async () => {
  const rootDirectory = await createProject()
  const help = await runCapturing(['--help'], rootDirectory)
  assert.equal(help.code, 0)
  assert.deepEqual(help.line, [message.output.usage()])
  const version = await runCapturing(['--version'], rootDirectory)
  assert.equal(version.code, 0)
  assert.match(version.line.at(0) ?? '', /^\d+\.\d+\.\d+/v)
  const bad = await runCapturing(['nonsense'], rootDirectory)
  assert.equal(bad.code, 1)
  assert.deepEqual(bad.line, [message.problem.commandUnknown('nonsense')])
})

await test('a project with nothing to measure exits 1 with why', async () => {
  const rootDirectory = await createGitRepositoryStaged({
    'package.json': '{}',
    'stats/general/config.json': '{}',
  })
  const { code, line } = await runCapturing(['collect'], rootDirectory)
  assert.equal(code, 1)
  assert.deepEqual(line, [
    message.problem.includeEmpty('["src"]', rootDirectory),
  ])
})

await test('pre-commit prints what it did', async () => {
  const rootDirectory = await createGitRepository({
    'package.json': '{}',
    'src/a.ts': 'x\n',
    'stats/general/config.json': '{}',
  })
  await runGit(rootDirectory, 'add', '--', 'src/a.ts')
  const { code, line } = await runCapturing(['pre-commit'], rootDirectory)
  assert.equal(code, 0)
  assert.deepEqual(line, [message.preCommit.snapshotTaken])
})

await test('pre-commit never blocks outside a repository', async () => {
  const notRepository = await createDirectory({
    'package.json': '{}',
    'src/a.ts': 'x\n',
    'stats/general/config.json': '{}',
  })
  const hiccup = await runCapturing(['pre-commit'], notRepository)
  assert.equal(hiccup.code, 0)
  assert.ok(
    (hiccup.line.at(0) ?? '').startsWith(message.output.statsSkipped(''))
  )
})

await test('pre-commit never blocks on a bad config', async () => {
  const badConfig = await createDirectory({
    'package.json': '{}',
    'stats/general/config.json': '{ "nonsense": [] }',
  })
  const bad = await runCapturing(['pre-commit'], badConfig)
  assert.equal(bad.code, 0)
  assert.match(bad.line.at(0) ?? '', /unknown key "nonsense"/v)
})

await test('a bad config stops every other command, exit 1 with why', async () => {
  const rootDirectory = await createDirectory({
    'package.json': '{}',
    'stats/general/config.json': '{ "nonsense": [] }',
  })
  const { code, line } = await runCapturing([], rootDirectory)
  assert.equal(code, 1)
  assert.match(line.at(0) ?? '', /unknown key "nonsense"/v)
})

await test('drop refuses an unknown snapshot', async () => {
  const rootDirectory = await createGitRepository({
    'package.json': '{}',
    'src/a.ts': 'x\n',
    'stats/general/config.json': '{}',
  })
  const { code, line } = await runCapturing(
    ['drop', '2026-01-01T00-00-00.json'],
    rootDirectory
  )
  assert.equal(code, 1)
  const path = nodePath.join(
    rootDirectory,
    'stats/general/data/2026-01-01T00-00-00.json'
  )
  assert.deepEqual(line, [message.problem.snapshotUnknown(path)])
})

await test('init writes a config, which a second init refuses to replace', async () => {
  const rootDirectory = await createGitRepository({
    'docs/a.js': 'x\n',
    'src/a.ts': 'x\n',
  })
  const { code, line } = await runCapturing(['init'], rootDirectory)
  const config = nodePath.join(rootDirectory, 'stats/general/config.json')
  assert.equal(code, 0)
  assert.deepEqual(line, [
    message.output.initDone(config, {
      include: [{ count: 1, path: 'src' }],
      omitted: [{ count: 1, path: 'docs' }],
    }),
  ])
  const again = await runCapturing(['init'], rootDirectory)
  assert.equal(again.code, 1)
  assert.deepEqual(again.line, [message.problem.configExisting(config)])
})

await test('without a config a run points at init, and pre-commit still never blocks', async () => {
  const rootDirectory = await createGitRepository({ 'src/a.ts': 'x\n' })
  const missing = message.problem.configMissing(
    nodePath.join(rootDirectory, 'stats/general/config.json')
  )
  const { code, line } = await runCapturing([], rootDirectory)
  assert.equal(code, 1)
  assert.deepEqual(line, [missing])
  const hook = await runCapturing(['pre-commit'], rootDirectory)
  assert.equal(hook.code, 0)
  assert.deepEqual(hook.line, [message.output.statsSkipped(missing)])
})

await test('backfill says what it added, then that nothing is left to fill', async () => {
  const rootDirectory = await createProject()
  await runGit(rootDirectory, 'commit', '--quiet', '-m', 'First')
  const name = await runGit(rootDirectory, 'log', '--format=%h %s')
  const { code, line } = await runCapturing(['backfill'], rootDirectory)
  assert.equal(code, 0)
  assert.deepEqual(line, [
    message.output.backfillDone({ commit: [name.trim()], earlier: 0 }),
  ])
  const again = await runCapturing(['backfill'], rootDirectory)
  assert.deepEqual(again.line, [
    message.output.backfillDone({ commit: [], earlier: 0 }),
  ])
})
