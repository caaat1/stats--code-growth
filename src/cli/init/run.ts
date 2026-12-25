import { message } from '../../message.ts'
import { runStatsInit } from '../../stats/init/run.ts'

export async function runCliInit(
  cwd: string,
  directory: string | undefined
): Promise<string> {
  const { config, suggestion } = await runStatsInit(cwd, directory)
  return message.output.initDone(config, suggestion)
}
