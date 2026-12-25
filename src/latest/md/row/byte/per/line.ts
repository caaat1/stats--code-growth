import { ratioDecimal } from '../../../../../ratio/decimal.ts'
import { readTotalAverage } from '../../../../../total/average/read.ts'
import type { LatestMdRow } from '../../../row.ts'

export const latestMdRowBytePerLine: readonly LatestMdRow[] = [
  {
    decimals: ratioDecimal.bytePerLine,
    label: 'byte / line',
    read: (total): number => readTotalAverage(total).byte.per.line,
  },
]
