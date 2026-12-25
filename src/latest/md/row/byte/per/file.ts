import { ratioDecimal } from '../../../../../ratio/decimal.ts'
import { readTotalAverage } from '../../../../../total/average/read.ts'
import { readTotalPerEntry } from '../../../../../total/per/entry/read.ts'
import type { LatestMdRow } from '../../../row.ts'

export const latestMdRowBytePerFile: readonly LatestMdRow[] = [
  {
    decimals: ratioDecimal.byte,
    label: 'byte / file',
    read: (total): number => readTotalAverage(total).byte.per.file,
  },
  {
    decimals: ratioDecimal.byte,
    label: 'byte / entry',
    read: (total) => readTotalPerEntry(total, total.byte, ratioDecimal.byte),
  },
]
