import nodePath from 'node:path'

import { pageFile } from '../../../page/file.ts'
import type { StatsPath } from '../../path.ts'

export function readStatsPathGenerated(path: StatsPath): string[] {
  return [
    path.latestMd,
    path.graphData,
    path.graphSvg,
    ...pageFile.map((each) => nodePath.join(path.directory, each)),
  ]
}
