import { dropStats } from '../../stats/drop.ts'
import { readStats } from '../../stats/read.ts'
import type { CliArgument } from '../argument.ts'
import { runCliCheck } from '../check/run.ts'
import { runCliCollect } from '../collect/run.ts'
import type { CliOutput } from '../output.ts'
import { runCliRender } from '../render/run.ts'

export async function runCliStats(
  { command, directory, snapshot }: CliArgument,
  cwd: string,
  output: CliOutput
): Promise<number> {
  const stats = await readStats(cwd, directory)
  if (command === 'check') {
    return await runCliCheck(stats, output)
  }
  if (command === 'drop') {
    await dropStats(stats, snapshot)
  }
  if (['collect', 'run'].includes(command)) {
    await runCliCollect(stats, output)
  }
  if (['render', 'run'].includes(command)) {
    await runCliRender(stats, output)
  }
  return 0
}
