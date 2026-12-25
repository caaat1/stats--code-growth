import { readErrorMessage } from '../error/message/read.ts'
import { message } from '../message.ts'
import { readPackageVersion } from '../package/version/read.ts'

import type { CliArgument } from './argument.ts'
import { parseCliArgument } from './argument/parse.ts'
import { runCliInit } from './init/run.ts'
import type { CliOutput } from './output.ts'
import { runCliPreCommit } from './pre/commit/run.ts'
import { runCliStats } from './stats/run.ts'

async function readAnswer(
  { command, directory }: CliArgument,
  cwd: string
): Promise<string | undefined> {
  if (command === 'help') {
    return message.output.usage()
  }
  if (command === 'version') {
    return await readPackageVersion()
  }
  if (command === 'init') {
    return await runCliInit(cwd, directory)
  }
  return undefined
}

async function run(
  argument: readonly string[],
  cwd: string,
  output: CliOutput
): Promise<number> {
  const parsed = parseCliArgument(argument)
  const answer = await readAnswer(parsed, cwd)
  if (answer !== undefined) {
    output.line(answer)
    return 0
  }
  if (parsed.command === 'pre-commit') {
    await runCliPreCommit(cwd, parsed.directory, output)
    return 0
  }
  return await runCliStats(parsed, cwd, output)
}

export async function runCli(
  argument: readonly string[],
  cwd: string,
  output: CliOutput
): Promise<number> {
  try {
    return await run(argument, cwd, output)
  } catch (error) {
    output.problem(readErrorMessage(error))
    return 1
  }
}
