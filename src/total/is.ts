import { isRecord } from '../record/is.ts'
import type { Total } from '../total.ts'

function isCount(value: unknown): value is number {
  return typeof value === 'number'
}

function isOptionalCount(value: unknown): value is number | undefined {
  return value === undefined || isCount(value)
}

export function isTotal(value: unknown): value is Total {
  return (
    isRecord(value) &&
    [value['byte'], value['file'], value['line']].every((each) =>
      isCount(each)
    ) &&
    [value['byteAllocated'], value['directory']].every((each) =>
      isOptionalCount(each)
    )
  )
}
