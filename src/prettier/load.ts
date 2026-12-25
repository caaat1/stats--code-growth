import { createRequire } from 'node:module'
import nodePath from 'node:path'

import { readErrorCode } from '../error/code/read.ts'
import { readErrorMessage } from '../error/message/read.ts'
import { message } from '../message.ts'
import type { Prettier } from '../prettier.ts'
import { isRecord } from '../record/is.ts'

function isPrettier(value: unknown): value is Prettier {
  return (
    isRecord(value) &&
    typeof value['format'] === 'function' &&
    typeof value['getFileInfo'] === 'function' &&
    typeof value['resolveConfig'] === 'function'
  )
}

function findPrettier(resolve: (name: string) => string): string | undefined {
  try {
    return resolve('prettier')
  } catch (error) {
    if (readErrorCode(error) === 'MODULE_NOT_FOUND') {
      return undefined
    }
    throw new Error(
      message.problem.fileUnreadable('prettier', readErrorMessage(error)),
      { cause: error }
    )
  }
}

export function loadPrettier(rootDirectory: string): Prettier | undefined {
  const load = createRequire(nodePath.join(rootDirectory, 'package.json'))
  const path = findPrettier((name) => load.resolve(name))
  if (path === undefined) {
    return undefined
  }
  const loaded: unknown = load(path)
  if (isPrettier(loaded)) {
    return loaded
  }
  throw new Error(message.problem.prettierUnknown)
}
