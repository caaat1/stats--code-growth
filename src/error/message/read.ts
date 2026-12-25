import { inspect, types } from 'node:util'

export function readErrorMessage(error: unknown): string {
  if (types.isNativeError(error)) {
    return error.message
  }
  return inspect(error)
}
