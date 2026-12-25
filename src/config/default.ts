import type { Config } from '../config.ts'

export const configDefault: Config = {
  exclude: [],
  include: ['src'],
  test: ['**/*.spec.*', '**/*.test.*'],
}
