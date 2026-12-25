import { ratioDecimal } from '../../ratio/decimal.ts'
import { divideRatio } from '../../ratio/divide.ts'
import { readTotalAverage } from '../../total/average/read.ts'
import { readTotalEntry } from '../../total/entry/read.ts'
import type { Total } from '../../total.ts'
import type { GraphTally } from '../tally.ts'

type EntryTally = Pick<GraphTally, 'bytePerEntry' | 'entry' | 'linePerEntry'>

function createEntryTally(total: Total): EntryTally {
  const entry = readTotalEntry(total)
  if (entry === undefined) {
    return {}
  }
  return {
    bytePerEntry: divideRatio(total.byte, entry, ratioDecimal.byte),
    entry,
    linePerEntry: divideRatio(total.line, entry, ratioDecimal.line),
  }
}

export function createGraphTally(total: Total): GraphTally {
  const { byte, line } = readTotalAverage(total)
  const { byteAllocated } = total
  return {
    ...createEntryTally(total),
    ...(byteAllocated !== undefined && { byteAllocated }),
    byte: total.byte,
    bytePerFile: byte.per.file,
    bytePerLine: byte.per.line,
    file: total.file,
    line: total.line,
    linePerFile: line.per.file,
  }
}
