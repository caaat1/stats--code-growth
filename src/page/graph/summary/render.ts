import type { GraphTally } from '../../../graph/tally.ts'
import { formatNumber } from '../../../number/format.ts'
import { readTrendDirection } from '../../../trend/direction/read.ts'
import { formatTrend } from '../../../trend/format.ts'
import { findPageGraphElement } from '../element/find.ts'
import type { PageGraphSummary } from '../summary.ts'

function createCell(text: string, kind = ''): HTMLTableCellElement {
  const cell = document.createElement('td')
  cell.textContent = text
  cell.setAttribute('class', kind)
  return cell
}

function readBefore(
  previous: GraphTally | undefined,
  read: PageGraphSummary['row'][number]['read']
): number | undefined {
  if (previous === undefined) {
    return undefined
  }
  return read(previous)
}

function createRow(
  { decimals, label, read }: PageGraphSummary['row'][number],
  last: GraphTally,
  previous: GraphTally | undefined
): readonly HTMLTableRowElement[] {
  const value = read(last)
  if (value === undefined) {
    return []
  }
  const before = readBefore(previous, read) ?? value
  const row = document.createElement('tr')
  row.append(
    createCell(label),
    createCell(formatNumber(value, decimals)),
    createCell(
      formatTrend(value, before, decimals),
      readTrendDirection(value - before)?.name
    )
  )
  return [row]
}

export function renderPageGraphSummary(
  { body, row }: PageGraphSummary,
  tally: readonly (GraphTally | undefined)[]
): undefined {
  const [last, previous] = tally.toReversed()
  const element = findPageGraphElement(body, HTMLTableSectionElement)
  element.replaceChildren()
  if (last !== undefined) {
    element.append(...row.flatMap((each) => createRow(each, last, previous)))
  }
}
