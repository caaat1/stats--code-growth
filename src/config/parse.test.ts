import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import nodePath from 'node:path'
import { test } from 'node:test'

import { message } from '../message.ts'
import { findPackageRootDirectory } from '../package/root/directory/find.ts'
import { isRecord } from '../record/is.ts'

import { configDefault } from './default.ts'
import { parseConfig } from './parse.ts'

const path = 'stats/general/config.json'

await test('parseConfig fills what the file does not say from the defaults, and leaves $schema out', () => {
  assert.deepEqual(parseConfig('{}', path), configDefault)
  assert.deepEqual(
    parseConfig('{ "$schema": "x.json", "include": ["lib"] }', path),
    { ...configDefault, include: ['lib'] }
  )
  assert.deepEqual(parseConfig('{ "test": [] }', path).test, [])
})

await test('parseConfig refuses a key it does not know, naming the ones it takes', () => {
  assert.throws(() => parseConfig('{ "includes": ["src"] }', path), {
    message: message.problem.configKeyUnknown(
      path,
      'includes',
      'exclude, include, project, test'
    ),
  })
})

await test('parseConfig refuses a value that is not a list of strings', () => {
  assert.throws(() => parseConfig('{ "include": "src" }', path), {
    message: message.problem.configNotList(path, 'include'),
  })
  assert.throws(() => parseConfig('{ "test": [1] }', path), {
    message: message.problem.configNotList(path, 'test'),
  })
})

await test('parseConfig takes a project name, and refuses one that is not a string', () => {
  assert.equal(parseConfig('{ "project": "x" }', path).project, 'x')
  assert.equal(parseConfig('{}', path).project, undefined)
  assert.throws(() => parseConfig('{ "project": ["x"] }', path), {
    message: message.problem.configNotString(path, 'project'),
  })
})

await test('parseConfig refuses a file that is not a JSON object', () => {
  assert.throws(() => parseConfig('{ oops', path), /is not valid JSON/v)
  for (const text of ['[]', '1', 'null']) {
    assert.throws(() => parseConfig(text, path), {
      message: message.problem.configNotObject(path),
    })
  }
})

await test('the shipped schema describes the same keys parseConfig takes', async () => {
  const rootDirectory = await findPackageRootDirectory(import.meta.dirname)
  const text = await readFile(
    nodePath.join(rootDirectory, 'schema/config.json'),
    'utf8'
  )
  const schema: unknown = JSON.parse(text)
  assert.ok(isRecord(schema) && isRecord(schema['properties']))
  assert.equal(schema['additionalProperties'], false)
  const key = new Set(Object.keys(schema['properties']))
  assert.deepEqual(
    key,
    new Set(['$schema', 'exclude', 'include', 'project', 'test'])
  )
  assert.ok(Object.keys(configDefault).every((each) => key.has(each)))
})
