import { isRecord } from '../record/is.ts'
import type { Snapshot } from '../snapshot.ts'
import { isTotal } from '../total/is.ts'

export function isSnapshot(value: unknown): value is Snapshot {
  return (
    isRecord(value) &&
    isTotal(value['total']) &&
    (value['test'] === undefined || isTotal(value['test'])) &&
    ['string', 'undefined'].includes(typeof value['commit'])
  )
}
