import type { Snapshot } from '../../snapshot.ts'

import { latestMdHeadingCount } from './(heading)/count.ts'
import { latestMdHeadingRatio } from './(heading)/ratio.ts'
import { latestMdRowBytePerFile } from './row/byte/per/file.ts'
import { latestMdRowBytePerLine } from './row/byte/per/line.ts'
import { latestMdRowCount } from './row/count.ts'
import { latestMdRowLinePerFile } from './row/line/per/file.ts'
import { createLatestMdTable } from './table/create.ts'
import { readLatestMdTally } from './tally/read.ts'

export function renderLatestMd(
  project: string,
  last: Snapshot,
  previous?: Snapshot
): string {
  const shared = {
    hasTrend: previous !== undefined,
    tally: readLatestMdTally(last, previous),
  }
  const ratio = { ...shared, heading: latestMdHeadingRatio }
  const part = [
    `# ${project} stats`,
    '## files · entries · lines · bytes',
    createLatestMdTable({
      ...shared,
      heading: latestMdHeadingCount,
      row: latestMdRowCount,
    }),
    '## bytes / file',
    createLatestMdTable({ ...ratio, row: latestMdRowBytePerFile }),
    '## lines / file',
    createLatestMdTable({ ...ratio, row: latestMdRowLinePerFile }),
    '## bytes / line',
    createLatestMdTable({ ...ratio, row: latestMdRowBytePerLine }),
  ]
  return `${part.join('\n\n')}\n`
}
