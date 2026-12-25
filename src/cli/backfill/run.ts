import { message } from '../../message.ts'
import { runStatsBackfill } from '../../stats/backfill/run.ts'
import type { Stats } from '../../stats.ts'
import type { CliOutput } from '../output.ts'

export async function runCliBackfill(
  stats: Stats,
  output: CliOutput
): Promise<undefined> {
  output.line(message.output.backfillDone(await runStatsBackfill(stats)))
}
