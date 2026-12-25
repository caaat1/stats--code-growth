import nodePath from 'node:path'

import { message } from '../../message.ts'
import { renderStats } from '../../stats/render.ts'
import type { Stats } from '../../stats.ts'
import type { CliOutput } from '../output.ts'

export async function runCliRender(
  stats: Stats,
  output: CliOutput
): Promise<undefined> {
  const count = await renderStats(stats)
  if (count === 0) {
    output.problem(message.output.renderEmpty(stats.path.data))
    return
  }
  output.line(
    message.output.renderDone(
      count,
      nodePath.join(stats.path.directory, 'graph.html')
    )
  )
}
