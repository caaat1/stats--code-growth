import type { Measure } from '../measure.ts'
import { message } from '../message.ts'
import { formatNumber } from '../number/format.ts'
import { ratioDecimal } from '../ratio/decimal.ts'
import { readTotalAverage } from '../total/average/read.ts'
import type { Total } from '../total.ts'

function describeCount(total: Total): Readonly<{
  byte: string
  entry: string
  file: string
  line: string
}> {
  return {
    byte: formatNumber(total.byte),
    entry: formatNumber(total.file + (total.directory ?? 0)),
    file: formatNumber(total.file),
    line: formatNumber(total.line),
  }
}

export function reportMeasure(
  project: string,
  { test, total }: Measure,
  byteOnDisk: number
): string {
  const { byte, line } = readTotalAverage(total)
  return [
    message.report.heading(project),
    message.report.total({
      ...describeCount(total),
      byteAllocated: formatNumber(total.byteAllocated ?? 0),
      byteOnDisk: formatNumber(byteOnDisk),
    }),
    message.report.test(describeCount(test)),
    message.report.average({
      bytePerFile: formatNumber(byte.per.file, ratioDecimal.byte),
      bytePerLine: formatNumber(byte.per.line, ratioDecimal.bytePerLine),
      linePerFile: formatNumber(line.per.file, ratioDecimal.line),
    }),
  ].join('\n')
}
