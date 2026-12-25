import type { Config } from '../config.ts'
import { readErrorCode } from '../error/code/read.ts'
import { readErrorMessage } from '../error/message/read.ts'
import { readFileText } from '../file/text/read.ts'
import { message } from '../message.ts'

import { configDefault } from './default.ts'
import { parseConfig } from './parse.ts'

async function readText(path: string): Promise<string | undefined> {
  try {
    return await readFileText(path)
  } catch (error) {
    if (readErrorCode(error) === 'ENOENT') {
      return undefined
    }
    throw new Error(
      message.problem.fileUnreadable(path, readErrorMessage(error)),
      { cause: error }
    )
  }
}

export async function readConfig(path: string): Promise<Config> {
  const text = await readText(path)
  if (text === undefined) {
    return configDefault
  }
  return parseConfig(text, path)
}
