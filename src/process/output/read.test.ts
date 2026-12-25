import assert from 'node:assert/strict'
import { test } from 'node:test'

import { message } from '../../message.ts'

import { readProcessOutput } from './read.ts'

const size = { unread: 10_000_000 }

await test('readProcessOutput reports how a process failed, though it left its input unread', async () => {
  const argument = ['-e', 'console.error("why"); process.exitCode = 3']
  await assert.rejects(
    readProcessOutput({
      argument,
      command: process.execPath,
      input: 'x'.repeat(size.unread),
    }),
    {
      message: message.problem.processFailed(
        [process.execPath, ...argument].join(' '),
        'why'
      ),
    }
  )
})

await test('readProcessOutput takes the output of a process that leaves its input unread', async () => {
  const output = await readProcessOutput({
    argument: ['-e', 'console.log("done")'],
    command: process.execPath,
    input: 'x'.repeat(size.unread),
  })
  assert.equal(output.toString().trim(), 'done')
})

await test('readProcessOutput hands the input over whole', async () => {
  const output = await readProcessOutput({
    argument: ['-e', 'process.stdin.pipe(process.stdout)'],
    command: process.execPath,
    input: 'x'.repeat(size.unread),
  })
  assert.equal(output.byteLength, size.unread)
})
