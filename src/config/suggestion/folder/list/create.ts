import nodePath from 'node:path'

import { codeExtension } from '../../../../code/extension.ts'
import type { ConfigSuggestionFolder } from '../../folder.ts'
import { readConfigSuggestionFolderKind } from '../kind/read.ts'

const MANIFEST = 'package.json'

function isHidden(path: string): boolean {
  return path.split('/').some((each) => each.startsWith('.'))
}

function isPackage(directory: string): boolean {
  return directory
    .split('/')
    .every(
      (each) =>
        each !== 'lib' &&
        each !== 'src' &&
        readConfigSuggestionFolderKind(each) === 'source'
    )
}

function findPackage(path: readonly string[]): string[] {
  return path
    .filter((each) => nodePath.posix.basename(each) === MANIFEST)
    .map((each) => nodePath.posix.dirname(each))
    .filter((each) => each !== '.' && isPackage(each))
    .toSorted((one, other) => other.length - one.length)
}

function readFolder(path: string, packageDirectory: readonly string[]): string {
  const base =
    packageDirectory.find((each) => path.startsWith(`${each}/`)) ?? ''
  const [first = '', ...rest] = nodePath.posix.relative(base, path).split('/')
  if (rest.length === 0) {
    return nodePath.posix.join(base, `*${nodePath.posix.extname(first)}`)
  }
  return nodePath.posix.join(base, first)
}

function isCode(path: string): boolean {
  return codeExtension.includes(nodePath.posix.extname(path).toLowerCase())
}

export function createConfigSuggestionFolderList(
  path: readonly string[]
): ConfigSuggestionFolder[] {
  const visible = path.filter((each) => !isHidden(each))
  const packageDirectory = findPackage(visible)
  const code = visible.filter((each) => isCode(each))
  return Map.groupBy(code, (each) => readFolder(each, packageDirectory))
    .entries()
    .map(([folder, file]) => ({
      count: file.length,
      kind: readConfigSuggestionFolderKind(folder),
      path: folder,
    }))
    .toArray()
    .toSorted((one, other) => one.path.localeCompare(other.path, 'en'))
}
