import assert from 'node:assert/strict'
import { test } from 'node:test'

import type { ConfigSuggestion } from '../suggestion.ts'

import { createConfigSuggestion } from './create.ts'

function readPath({ include, omitted }: ConfigSuggestion): Readonly<{
  include: readonly string[]
  omitted: readonly string[]
}> {
  return {
    include: include.map((each) => each.path),
    omitted: omitted.map((each) => each.path),
  }
}

await test('createConfigSuggestion takes every folder holding code, and lists what it leaves out', () => {
  const suggestion = createConfigSuggestion([
    '.github/build.js',
    'README.md',
    'docs/page.html',
    'eslint.config.ts',
    'image/logo.png',
    'lib/b.ts',
    'package.json',
    'scripts/release.mjs',
    'src/a.ts',
    'src/deep/c.ts',
  ])
  assert.deepEqual(readPath(suggestion), {
    include: ['lib', 'src'],
    omitted: ['*.ts', 'docs', 'scripts'],
  })
  assert.deepEqual(
    suggestion.include.map((each) => each.count),
    [1, 2]
  )
})

await test('createConfigSuggestion measures a test folder and names it among the tests', () => {
  const suggestion = createConfigSuggestion(['src/a.py', 'tests/a.py'])
  assert.deepEqual(readPath(suggestion).include, ['src', 'tests'])
  assert.deepEqual(suggestion.test, ['**/*.spec.*', '**/*.test.*', 'tests'])
})

await test('createConfigSuggestion looks inside each package of a larger repository', () => {
  const suggestion = createConfigSuggestion([
    'package.json',
    'packages/client/package.json',
    'packages/client/src/a.tsx',
    'packages/client/src/inner/package.json',
    'packages/client/src/inner/c.ts',
    'packages/client/vite.config.ts',
    'packages/server/package.json',
    'packages/server/src/b.ts',
    'packages/server/test/b.ts',
  ])
  assert.deepEqual(readPath(suggestion), {
    include: [
      'packages/client/src',
      'packages/server/src',
      'packages/server/test',
    ],
    omitted: ['packages/client/*.ts'],
  })
})

await test('createConfigSuggestion takes loose files and script folders where no folder holds the source', () => {
  assert.deepEqual(
    readPath(createConfigSuggestion(['eslint.config.ts', 'script/a.ts'])),
    { include: ['*.ts', 'script'], omitted: [] }
  )
  const suggestion = createConfigSuggestion(['go.mod', 'main.go', 'docs/a.js'])
  assert.deepEqual(readPath(suggestion), {
    include: ['*.go'],
    omitted: ['docs'],
  })
})

await test('createConfigSuggestion includes nothing without source, not even tests alone', () => {
  assert.deepEqual(readPath(createConfigSuggestion(['test/a.ts'])), {
    include: [],
    omitted: ['test'],
  })
  assert.deepEqual(createConfigSuggestion(['README.md']).include, [])
})

await test('createConfigSuggestion takes a folder named like an object member as source', () => {
  assert.deepEqual(
    readPath(createConfigSuggestion(['constructor/a.ts'])).include,
    ['constructor']
  )
})

await test('createConfigSuggestion passes over installed packages that Git does not ignore', () => {
  assert.deepEqual(
    readPath(
      createConfigSuggestion([
        'node_modules/other/lib/b.js',
        'node_modules/other/package.json',
        'src/a.ts',
      ])
    ),
    { include: ['src'], omitted: [] }
  )
})
