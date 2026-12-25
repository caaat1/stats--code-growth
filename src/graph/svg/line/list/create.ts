import { message } from '../../../../message.ts'
import type { Snapshot } from '../../../../snapshot.ts'
import type { GraphSvgLine } from '../../line.ts'

function readLineWithoutTest({ test, total }: Snapshot): number | undefined {
  if (test === undefined) {
    return undefined
  }
  return total.line - test.line
}

export function createGraphSvgLineList(
  snapshot: readonly Snapshot[]
): GraphSvgLine[] {
  const value = snapshot.map(({ total }) => total.line)
  const withoutTest = snapshot.map((each) => readLineWithoutTest(each))
  if (withoutTest.at(-1) === undefined) {
    return [{ key: 'all', name: message.graph.line, value }]
  }
  return [
    { key: 'all', name: message.graph.withTest, value },
    { key: 'code', name: message.graph.withoutTest, value: withoutTest },
  ]
}
