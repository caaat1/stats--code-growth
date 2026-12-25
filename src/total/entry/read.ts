import type { Total } from '../../total.ts'

export function readTotalEntry({ directory, file }: Total): number | undefined {
  if (directory === undefined) {
    return undefined
  }
  return file + directory
}
