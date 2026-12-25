import type { Config } from './config.ts'
import type { StatsPath } from './stats/path.ts'

export type Stats = Readonly<{
  config: Config
  path: StatsPath
  project: string
  rootDirectory: string
}>
