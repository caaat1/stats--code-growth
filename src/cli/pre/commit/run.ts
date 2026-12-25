import { readErrorMessage } from '../../../error/message/read.ts'
import { message } from '../../../message.ts'
import { runStatsPreCommit } from '../../../stats/pre/commit/run.ts'
import { readStats } from '../../../stats/read.ts'
import type { CliOutput } from '../../output.ts'

export async function runCliPreCommit(
  cwd: string,
  directory: string | undefined,
  output: CliOutput
): Promise<undefined> {
  try {
    const stats = await readStats(cwd, directory)
    output.line(await runStatsPreCommit(stats, new Date()))
  } catch (error) {
    output.problem(message.output.statsSkipped(readErrorMessage(error)))
  }
}
