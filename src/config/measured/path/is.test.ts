import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import nodePath from 'node:path'
import { test } from 'node:test'

import { createDirectory } from '../../../../test/helper/directory/create.ts'
import type { Config } from '../../../config.ts'
import { findConfigEntry } from '../../entry/find.ts'

import { isConfigMeasuredPath } from './is.ts'

const config: Config = { exclude: ['src/skip'], include: ['src', 'lib/*.ts'] }

await test('isConfigMeasuredPath takes what include names, less what exclude does', () => {
  assert.equal(isConfigMeasuredPath(config, 'src/a.ts'), true)
  assert.equal(isConfigMeasuredPath(config, 'src/deep/er/a.ts'), true)
  assert.equal(isConfigMeasuredPath(config, 'lib/a.ts'), true)
  assert.equal(isConfigMeasuredPath(config, 'lib/deep/a.ts'), false)
  assert.equal(isConfigMeasuredPath(config, 'src/skip/a.ts'), false)
  assert.equal(isConfigMeasuredPath(config, 'other/a.ts'), false)
  assert.equal(isConfigMeasuredPath(config, 'package.json'), false)
})

await test('isConfigMeasuredPath leaves dotfiles out, like a scan', () => {
  assert.equal(isConfigMeasuredPath(config, 'src/.hidden/a.ts'), false)
  assert.equal(isConfigMeasuredPath(config, 'src/.a.yml'), false)
})

await test('isConfigMeasuredPath agrees with what a scan finds on disk', async () => {
  const file = {
    'lib/a.ts': '',
    'lib/deep/b.ts': '',
    'other/c.ts': '',
    'src/.e.yml': '',
    'src/.hidden/d.ts': '',
    'src/a.ts': '',
    'src/skip/f.ts': '',
    'src/sub/b.ts': '',
  }
  const rootDirectory = await createDirectory(file)
  const entry = await Array.fromAsync(findConfigEntry(config, rootDirectory))
  const found = entry
    .filter((each) => each.isFile())
    .map((each) =>
      nodePath
        .relative(rootDirectory, nodePath.join(each.parentPath, each.name))
        .replaceAll('\\', '/')
    )

  const measured = Object.keys(file).filter((path) =>
    isConfigMeasuredPath(config, path)
  )
  assert.deepEqual(new Set(measured), new Set(found))
  assert.equal(
    await readFile(nodePath.join(rootDirectory, 'lib/a.ts'), 'utf8'),
    ''
  )
})
