import assert from 'node:assert/strict'
import nodePath from 'node:path'
import { test } from 'node:test'

import { createDirectory } from '../../test/helper/directory/create.ts'
import { createGitRepositoryStaged } from '../../test/helper/git/repository/staged/create.ts'
import { scanMeasure } from '../measure/scan.ts'
import { message } from '../message.ts'

import { configDefault } from './default.ts'
import { readConfig } from './read.ts'

await test('readConfig reads a config, and without one points at init', async () => {
  const rootDirectory = await createDirectory({
    'config.json': '{ "include": ["lib"] }',
  })
  const missing = nodePath.join(rootDirectory, 'missing.json')
  await assert.rejects(readConfig(missing), {
    message: message.problem.configMissing(missing),
  })
  const { include } = await readConfig(
    nodePath.join(rootDirectory, 'config.json')
  )
  assert.deepEqual(include, ['lib'])
})

await test('the default test patterns take in test and spec files of any language', async () => {
  const rootDirectory = await createGitRepositoryStaged({
    'src/a.js': '',
    'src/a.spec.js': '',
    'src/a.test.ts': '',
    'src/latest.ts': '',
  })
  const measure = await scanMeasure(configDefault, rootDirectory)
  assert.equal(measure.test.file, 2)
})
