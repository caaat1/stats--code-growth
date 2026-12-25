import type { MdTableAlignment } from '../../../md/table/alignment.ts'
import { createMdTable } from '../../../md/table/create.ts'
import { formatNumber } from '../../../number/format.ts'
import { formatTrend } from '../../../trend/format.ts'
import type { LatestMdHeading } from '../heading.ts'
import type { LatestMdRow } from '../row.ts'
import type { LatestMdTally } from '../tally.ts'

type Table = Readonly<{
  hasTrend: boolean
  heading: LatestMdHeading
  row: readonly LatestMdRow[]
  tally: readonly LatestMdTally[]
}>

function formatCell(value: number | undefined, decimals: number): string {
  if (value === undefined) {
    return ''
  }
  return formatNumber(value, decimals)
}

function createCell(
  { decimals, read }: LatestMdRow,
  { current, previous }: LatestMdTally,
  hasTrend: boolean
): string[] {
  const value = read(current)
  const cell = formatCell(value, decimals)
  if (!hasTrend) {
    return [cell]
  }
  if (value === undefined || previous === undefined) {
    return [cell, '']
  }
  return [cell, formatTrend(value, read(previous), decimals)]
}

function createTallyHeader(
  { heading }: LatestMdTally,
  { hasTrend, heading: { value } }: Table
): string[] {
  if (hasTrend) {
    return [heading ?? value, 'trend']
  }
  return [heading ?? value]
}

function createHeader(table: Table): string[] {
  return [
    table.heading.label,
    ...table.tally.flatMap((each) => createTallyHeader(each, table)),
  ]
}

export function createLatestMdTable(table: Table): string {
  const { hasTrend, row, tally } = table
  const header = createHeader(table)
  const alignment: MdTableAlignment[] = [
    'left',
    ...header.slice(1).map(() => 'right' as const),
  ]
  const body = row
    .filter(({ read }) =>
      tally.some(({ current }) => read(current) !== undefined)
    )
    .map((each) => [
      each.label,
      ...tally.flatMap((one) => createCell(each, one, hasTrend)),
    ])
  return createMdTable(header, alignment, body)
}
