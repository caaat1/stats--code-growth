import { message } from '../../message.ts'
import { checkStats } from '../../stats/check.ts'
import type { Stats } from '../../stats.ts'
import type { CliOutput } from '../output.ts'

export async function runCliCheck(
  stats: Stats,
  output: CliOutput
): Promise<number> {
  const drift = await checkStats(stats)
  if (drift.length === 0) {
    output.line(message.output.checkMatching)
    return 0
  }
  for (const each of drift) {
    output.problem(each)
  }
  output.problem(message.output.checkRemedy)
  return 1
}
