import type { MdTableAlignment } from './alignment.ts'

const MARKER = { left: '', right: ':' }

function measureColumn(
  row: readonly (readonly string[])[],
  index: number
): number {
  return Math.max(...row.map((each) => each.at(index)?.length ?? 0))
}

function pad(cell: string, width: number, alignment: MdTableAlignment): string {
  if (alignment === 'right') {
    return cell.padStart(width)
  }
  return cell.padEnd(width)
}

function formatRow(cell: readonly string[]): string {
  return `| ${cell.join(' | ')} |`
}

export function createMdTable(
  header: readonly string[],
  alignment: readonly MdTableAlignment[],
  body: readonly (readonly string[])[]
): string {
  const column = alignment
    .entries()
    .map(([index, each]) => ({
      alignment: each,
      index,
      width: measureColumn([header, ...body], index),
    }))
    .toArray()
  const separator = column.map((each) =>
    MARKER[each.alignment].padStart(each.width, '-')
  )
  const [first = '', ...rest] = [header, ...body].map((row) =>
    formatRow(
      column.map((each) =>
        pad(row.at(each.index) ?? '', each.width, each.alignment)
      )
    )
  )
  return [first, formatRow(separator), ...rest].join('\n')
}
