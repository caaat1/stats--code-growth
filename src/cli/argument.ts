import type { CliCommand } from './command.ts'

export type CliArgument = Readonly<{
  command: CliCommand
  directory?: string
  snapshot: readonly string[]
}>
