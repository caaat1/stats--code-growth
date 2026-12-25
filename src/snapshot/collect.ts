import type { Config } from '../config.ts'
import { scanMeasure } from '../measure/scan.ts'
import type { Measure } from '../measure.ts'
import { message } from '../message.ts'

import type { SnapshotDate } from './date.ts'
import { writeSnapshot } from './write.ts'

type SnapshotRequest = Readonly<{
  config: Config
  dataDirectory: string
  date: SnapshotDate
  rootDirectory: string
}>

export async function collectSnapshot({
  config,
  dataDirectory,
  date,
  rootDirectory,
}: SnapshotRequest): Promise<Measure> {
  const measure = await scanMeasure(config, rootDirectory)
  if (measure.total.file === 0) {
    throw new Error(
      message.problem.includeEmpty(
        JSON.stringify(config.include),
        rootDirectory
      )
    )
  }
  await writeSnapshot({
    dataDirectory,
    date,
    rootDirectory,
    snapshot: measure,
  })
  return measure
}
