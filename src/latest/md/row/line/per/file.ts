import { ratioDecimal } from '../../../../../ratio/decimal.ts'
import { readTotalAverage } from '../../../../../total/average/read.ts'
import { readTotalPerEntry } from '../../../../../total/per/entry/read.ts'
import type { LatestMdRow } from '../../../row.ts'

export const latestMdRowLinePerFile: readonly LatestMdRow[] = [
  {
    decimals: ratioDecimal.line,
    label: 'line / file',
    read: (total): number => readTotalAverage(total).line.per.file,
  },
  {
    decimals: ratioDecimal.line,
    label: 'line / entry',
    read: (total) => readTotalPerEntry(total, total.line, ratioDecimal.line),
  },
]
