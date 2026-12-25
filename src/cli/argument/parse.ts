import { parseArgs as parseArgument } from 'node:util'

import { message } from '../../message.ts'
import type { CliArgument } from '../argument.ts'
import type { CliCommand } from '../command.ts'

const commandTaking: readonly CliCommand[] = [
  'backfill',
  'check',
  'collect',
  'drop',
  'init',
  'pre-commit',
  'render',
  'run',
]

function findCommand(word: string): CliCommand {
  const command = commandTaking.find((each) => each === word)
  if (command === undefined) {
    throw new Error(message.problem.commandUnknown(word))
  }
  return command
}

function refuseSnapshotMismatch(
  command: CliCommand,
  snapshot: readonly string[]
): undefined {
  if (command === 'drop' && snapshot.length === 0) {
    throw new Error(message.problem.dropEmpty)
  }
  if (command !== 'drop' && snapshot.length > 0) {
    throw new Error(message.problem.argumentExtra(command, snapshot.join(' ')))
  }
}

export function parseCliArgument(argument: readonly string[]): CliArgument {
  const { positionals, values } = parseArgument({
    allowPositionals: true,
    args: [...argument],
    options: {
      dir: { type: 'string' },
      help: { short: 'h', type: 'boolean' },
      version: { short: 'v', type: 'boolean' },
    },
  })
  if (values.help ?? false) {
    return { command: 'help', snapshot: [] }
  }
  if (values.version ?? false) {
    return { command: 'version', snapshot: [] }
  }
  const [word = 'run', ...snapshot] = positionals
  const command = findCommand(word)
  refuseSnapshotMismatch(command, snapshot)
  return {
    command,
    ...(values.dir !== undefined && { directory: values.dir }),
    snapshot,
  }
}
