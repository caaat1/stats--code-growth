import nodePath from 'node:path'

import type { Config } from '../config.ts'
import { writeFileText } from '../file/text/write.ts'
import { scanMeasure } from '../measure/scan.ts'
import type { Measure } from '../measure.ts'
import { message } from '../message.ts'
import { formatSource } from '../source/format.ts'

import type { SnapshotDate } from './date.ts'
import { createSnapshotFilename } from './filename/create.ts'

const JSON_INDENT = 2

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
  const path = nodePath.join(dataDirectory, createSnapshotFilename(date))
  const source = `${JSON.stringify(measure, undefined, JSON_INDENT)}\n`
  await writeFileText(path, await formatSource(rootDirectory, path, source))
  return measure
}
