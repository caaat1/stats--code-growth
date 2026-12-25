import assert from 'node:assert/strict'
import { test } from 'node:test'

import type { Config } from '../../../config.ts'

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

await test('isConfigMeasuredPath leaves out all below a folder that exclude matches', () => {
  const wild = { exclude: ['src/s*'], include: ['src'] }
  assert.equal(isConfigMeasuredPath(wild, 'src/skip/deep/a.ts'), false)
  assert.equal(isConfigMeasuredPath(wild, 'src/a.ts'), true)
})

await test('isConfigMeasuredPath reads ./src and src/ as src, and . as everything', () => {
  for (const include of ['./src', 'src/', './src/**/*.ts', '.']) {
    assert.equal(
      isConfigMeasuredPath({ include: [include] }, 'src/a.ts'),
      true,
      include
    )
  }
  assert.equal(
    isConfigMeasuredPath(
      { exclude: ['./src/skip/'], include: ['src'] },
      'src/skip/a.ts'
    ),
    false
  )
})
