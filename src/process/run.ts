import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { text } from 'node:stream/consumers'

import { message } from '../message.ts'

type ProcessRequest = Readonly<{
  argument: readonly string[]
  command: string
  cwd?: string
}>

export async function runProcess({
  argument,
  command,
  cwd,
}: ProcessRequest): Promise<string> {
  const child = spawn(command, argument, {
    ...(cwd !== undefined && { cwd }),
    stdio: ['ignore', 'pipe', 'pipe'],
  })
  const [output, detail] = await Promise.all([
    text(child.stdout),
    text(child.stderr),
    once(child, 'close'),
  ])
  if (child.exitCode !== 0) {
    throw new Error(
      message.problem.processFailed(
        [command, ...argument].join(' '),
        detail.trim()
      )
    )
  }
  return output
}
