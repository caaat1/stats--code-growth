import { dropStats } from '../../stats/drop.ts'
import { readStats } from '../../stats/read.ts'
import type { Stats } from '../../stats.ts'
import type { CliArgument } from '../argument.ts'
import { runCliBackfill } from '../backfill/run.ts'
import { runCliCheck } from '../check/run.ts'
import { runCliCollect } from '../collect/run.ts'
import type { CliOutput } from '../output.ts'
import { runCliRender } from '../render/run.ts'

async function change(
  { command, snapshot }: CliArgument,
  stats: Stats,
  output: CliOutput
): Promise<undefined> {
  if (command === 'backfill') {
    await runCliBackfill(stats, output)
    return
  }
  if (command === 'drop') {
    await dropStats(stats, snapshot)
    return
  }
  if (command !== 'render') {
    await runCliCollect(stats, output)
  }
  if (command !== 'collect') {
    await runCliRender(stats, output)
  }
}

export async function runCliStats(
  argument: CliArgument,
  cwd: string,
  output: CliOutput
): Promise<number> {
  const stats = await readStats(cwd, argument.directory)
  if (argument.command === 'check') {
    return await runCliCheck(stats, output)
  }
  await change(argument, stats, output)
  return 0
}
