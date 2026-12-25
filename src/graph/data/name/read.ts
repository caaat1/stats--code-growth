import { runInNewContext } from 'node:vm'

export function readGraphDataName(
  source: string,
  name: 'project' | 'scope'
): string | undefined {
  const value: unknown = runInNewContext(
    `${source}\ntypeof ${name} === 'undefined' ? undefined : ${name}`
  )
  if (typeof value === 'string') {
    return value
  }
  return undefined
}
