import { scanByteOnDisk } from '../../byte/on/disk/scan.ts'
import { reportMeasure } from '../../measure/report.ts'
import { collectStats } from '../../stats/collect.ts'
import type { Stats } from '../../stats.ts'
import type { CliOutput } from '../output.ts'

export async function runCliCollect(
  stats: Stats,
  output: CliOutput
): Promise<undefined> {
  const measure = await collectStats(stats, new Date())
  const byteOnDisk = await scanByteOnDisk(stats.config, stats.rootDirectory)
  output.line(reportMeasure(stats.project, measure, byteOnDisk))
}
