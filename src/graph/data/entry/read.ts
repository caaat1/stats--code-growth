import { runInNewContext } from 'node:vm'

export function readGraphDataEntry(source: string): readonly unknown[] {
  const value: unknown = runInNewContext(`${source}\nraw`)
  if (Array.isArray(value)) {
    return value
  }
  return []
}
