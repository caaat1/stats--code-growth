import assert from 'node:assert/strict'
import { glob, readFile } from 'node:fs/promises'
import nodePath from 'node:path'
import { test } from 'node:test'

import { findPackageRootDirectory } from '../src/package/root/directory/find.ts'

import { deriveEntityName } from './helper/entity/name/derive.ts'

const DECLARATION = /^export (?:async )?(?<kind>[a-z]+) (?<name>[\w$]+)/gmv

const exemption = new Set([
  'src/cli.ts',
  'src/index.ts',
  'src/page/graph/script.ts',
])

const rootDirectory = await findPackageRootDirectory(import.meta.dirname)
const found = await Array.fromAsync(glob('src/**/*.ts', { cwd: rootDirectory }))
const path = found
  .map((each) => each.replaceAll('\\', '/'))
  .filter((each) => !each.endsWith('.test.ts') && !exemption.has(each))

async function readDeclaration(each: string): Promise<
  readonly Readonly<{
    declared: string | undefined
    expected: string
    path: string
  }>[]
> {
  const source = await readFile(nodePath.join(rootDirectory, each), 'utf8')
  return source
    .matchAll(DECLARATION)
    .map(({ groups }) => ({
      declared: groups?.['name'],
      expected: deriveEntityName(groups?.['kind'] ?? '', each),
      path: each,
    }))
    .toArray()
}

await test('every exported entity is named by its path', async () => {
  const declaration = await Array.fromAsync(path, readDeclaration)
  assert.deepEqual(
    declaration
      .flat()
      .filter(({ declared, expected }) => declared !== expected),
    []
  )
})

await test('the check above reads the entities it is meant to', async () => {
  assert.ok(path.includes('src/total/subtract.ts'))
  const declaration = await readDeclaration('src/total/subtract.ts')
  assert.ok(declaration.some(({ declared }) => declared === 'subtractTotal'))
})
