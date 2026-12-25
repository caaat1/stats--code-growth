import { readErrorMessage } from '../error/message/read.ts'
import { message } from '../message.ts'
import { isRecord } from '../record/is.ts'
import type { Config } from '../config.ts'

import { configDefault } from './default.ts'

const KEY_LIST = 'exclude, include, project, test'

function parseJson(text: string, path: string): Readonly<{ value: unknown }> {
  try {
    return { value: JSON.parse(text) }
  } catch (error) {
    throw new Error(
      message.problem.configNotJson(path, readErrorMessage(error)),
      { cause: error }
    )
  }
}

function parseRecord(
  text: string,
  path: string
): Readonly<Record<string, unknown>> {
  const { value } = parseJson(text, path)
  if (isRecord(value)) {
    return value
  }
  throw new Error(message.problem.configNotObject(path))
}

function isStringList(value: unknown): value is readonly string[] {
  return Array.isArray(value) && value.every((each) => typeof each === 'string')
}

function parseList(
  value: unknown,
  path: string,
  key: string
): readonly string[] {
  if (!isStringList(value)) {
    throw new Error(message.problem.configNotList(path, key))
  }
  return value
}

function parseString(value: unknown, path: string, key: string): string {
  if (typeof value !== 'string') {
    throw new TypeError(message.problem.configNotString(path, key))
  }
  return value
}

function parseEntry(
  value: unknown,
  path: string,
  key: string
): Partial<Config> {
  switch (key) {
    case '$schema': {
      return {}
    }
    case 'exclude': {
      return { exclude: parseList(value, path, key) }
    }
    case 'include': {
      return { include: parseList(value, path, key) }
    }
    case 'project': {
      return { project: parseString(value, path, key) }
    }
    case 'test': {
      return { test: parseList(value, path, key) }
    }
    default: {
      throw new Error(message.problem.configKeyUnknown(path, key, KEY_LIST))
    }
  }
}

export function parseConfig(text: string, path: string): Config {
  let config = configDefault
  const value = parseRecord(text, path)
  for (const [key, each] of Object.entries(value)) {
    config = { ...config, ...parseEntry(each, path, key) }
  }
  return config
}
