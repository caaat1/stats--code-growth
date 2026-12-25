import type { Config } from '../../config.ts'

export function readConfigScope(config: Config): string {
  return config.include.join(', ')
}
