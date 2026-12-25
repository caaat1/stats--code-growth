import type { SnapshotDate } from '../date.ts'

const MILLISECOND = /\.\d+Z$/v

export function createSnapshotFilename(date: SnapshotDate): string {
  const time = date.toISOString().replace(MILLISECOND, '')
  return `${time.replaceAll(':', '-')}.json`
}
