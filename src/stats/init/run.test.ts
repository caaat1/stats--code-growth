import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import nodePath from 'node:path'
import { test } from 'node:test'

import packageJson from '../../../package.json' with { type: 'json' }
import { createGitRepository } from '../../../test/helper/git/repository/create.ts'
import { configSchemaFile } from '../../config/schema/file.ts'
import { runGit } from '../../git/run.ts'
import { message } from '../../message.ts'
import { collectStats } from '../collect.ts'
import { readStats } from '../read.ts'

import { runStatsInit } from './run.ts'

async function readJson(path: string): Promise<unknown> {
  return JSON.parse(await readFile(path, 'utf8'))
}

await test('runStatsInit writes a config that a snapshot can be taken with', async () => {
  const rootDirectory = await createGitRepository({
    '.gitignore': 'generated/\nnode_modules/\n',
    [configSchemaFile]: '{}',
    'generated/a.ts': 'x\n',
    'lib/a.ts': 'x\n',
    'package.json': '{}',
    'src/a.ts': 'x\n',
    'stats/general/graph/script.js': 'x\n',
  })
  const { config } = await runStatsInit(rootDirectory)
  assert.deepEqual(await readJson(config), {
    $schema: `../../${configSchemaFile}`,
    include: ['lib', 'src'],
    project: nodePath.basename(rootDirectory),
    test: ['**/*.spec.*', '**/*.test.*'],
  })
  await runGit(rootDirectory, 'add', '--all')
  const stats = await readStats(rootDirectory)
  const { total } = await collectStats(stats, new Date())
  assert.equal(total.file, 2)
})

await test('runStatsInit in a package below another config writes the package its own', async () => {
  const repository = await createGitRepository({
    'package/a/package.json': '{}',
    'package/a/src/a.ts': 'x\n',
    'stats/general/config.json': '{}',
  })
  const packageDirectory = nodePath.join(repository, 'package', 'a')
  const { config } = await runStatsInit(packageDirectory, 'metric/size')
  assert.equal(
    config,
    nodePath.join(packageDirectory, 'metric', 'size', 'config.json')
  )
  assert.deepEqual(await readJson(config), {
    include: ['src'],
    project: 'a',
    test: ['**/*.spec.*', '**/*.test.*'],
  })
})

await test('runStatsInit never overwrites a config', async () => {
  const rootDirectory = await createGitRepository({
    'src/a.ts': 'x\n',
    'stats/general/config.json': '{ "include": ["lib"] }',
  })
  const path = nodePath.join(rootDirectory, 'stats/general/config.json')
  await assert.rejects(runStatsInit(rootDirectory), {
    message: message.problem.configExisting(path),
  })
  assert.deepEqual(await readJson(path), { include: ['lib'] })
})

await test('runStatsInit without any code says to write the config by hand', async () => {
  const rootDirectory = await createGitRepository({ 'README.md': 'x\n' })
  const path = nodePath.join(rootDirectory, 'stats/general/config.json')
  await assert.rejects(runStatsInit(rootDirectory), {
    message: message.problem.suggestionEmpty(rootDirectory, path),
  })
})

await test('the schema path names this package', () => {
  assert.equal(
    configSchemaFile,
    `node_modules/${packageJson.name}/schema/config.json`
  )
})
