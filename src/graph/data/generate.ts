import type { GraphEntry } from '../entry.ts'

export function generateGraphData(
  entry: readonly GraphEntry[],
  project: string,
  scope: string
): string {
  return [
    `const project = ${JSON.stringify(project)}`,
    `const scope = ${JSON.stringify(scope)}`,
    `const raw = ${JSON.stringify(entry)}`,
    '',
  ].join('\n')
}
