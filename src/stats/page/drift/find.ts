import { message } from '../../../message.ts'
import type { Stats } from '../../../stats.ts'
import { isStatsFileCurrent } from '../../file/current/is.ts'
import { readStatsPage } from '../read.ts'

export async function findStatsPageDrift({
  path,
  rootDirectory,
}: Stats): Promise<string[]> {
  const page = await readStatsPage(path)
  const drift = await Promise.all(
    page.map(async (each) => {
      if (await isStatsFileCurrent(rootDirectory, each.path, each.source)) {
        return []
      }
      return [message.drift.page(each.file)]
    })
  )
  return drift.flat()
}
