import { isRecord } from '../../record/is.ts'

export function readErrorCode(error: unknown): string | undefined {
  if (isRecord(error) && typeof error['code'] === 'string') {
    return error['code']
  }
  return undefined
}
