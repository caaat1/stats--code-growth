import type { Config } from '../config.ts'
import { writeGitTree } from '../git/tree/write.ts'
import type { Measure } from '../measure.ts'

import { createMeasureTreeScan } from './tree/scan/create.ts'

export async function scanMeasure(
  config: Config,
  rootDirectory: string
): Promise<Measure> {
  const scan = createMeasureTreeScan(config, rootDirectory)
  return await scan(await writeGitTree(rootDirectory))
}
