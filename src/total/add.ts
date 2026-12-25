import type { Total } from '../total.ts'

export function addTotal(
  total: Required<Total>,
  part: Required<Total>
): Required<Total> {
  return {
    byte: total.byte + part.byte,
    byteAllocated: total.byteAllocated + part.byteAllocated,
    directory: total.directory + part.directory,
    file: total.file + part.file,
    line: total.line + part.line,
  }
}
