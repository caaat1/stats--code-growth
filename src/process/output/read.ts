import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { Readable } from 'node:stream'
import { buffer, text } from 'node:stream/consumers'
import { pipeline } from 'node:stream/promises'

import { message } from '../../message.ts'
import type { ProcessRequest } from '../request.ts'

export async function readProcessOutput({
  argument,
  command,
  cwd,
  input = '',
}: ProcessRequest): Promise<Buffer> {
  const child = spawn(command, argument, {
    ...(cwd !== undefined && { cwd }),
    stdio: ['pipe', 'pipe', 'pipe'],
  })
  const source = Readable.from([input])
  const [output, detail] = await Promise.all([
    buffer(child.stdout),
    text(child.stderr),
    once(child, 'close'),
    Promise.allSettled([pipeline(source, child.stdin)]),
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
