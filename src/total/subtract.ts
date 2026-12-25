import type { Total } from '../total.ts'

function subtractCount(
  count: number | undefined,
  part: number | undefined
): number | undefined {
  if (count === undefined || part === undefined) {
    return undefined
  }
  return count - part
}

export function subtractTotal(total: Total, part: Total): Total {
  const byteAllocated = subtractCount(total.byteAllocated, part.byteAllocated)
  const directory = subtractCount(total.directory, part.directory)
  return {
    byte: total.byte - part.byte,
    ...(byteAllocated !== undefined && { byteAllocated }),
    ...(directory !== undefined && { directory }),
    file: total.file - part.file,
    line: total.line - part.line,
  }
}
