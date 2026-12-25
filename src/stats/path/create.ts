import nodePath from 'node:path'

import type { StatsPath } from '../path.ts'

export function createStatsPath(directory: string): StatsPath {
  return {
    config: nodePath.join(directory, 'config.json'),
    data: nodePath.join(directory, 'data'),
    directory,
    graphData: nodePath.join(directory, 'graph', 'data.js'),
    graphSvg: nodePath.join(directory, 'graph.svg'),
    latestMd: nodePath.join(directory, 'latest.md'),
  }
}
