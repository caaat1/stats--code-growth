import type { GraphSvgScale } from '../../scale.ts'

type Value = number | undefined

function readCommand(previous: Value): 'L' | 'M' {
  if (previous === undefined) {
    return 'M'
  }
  return 'L'
}

export function renderGraphSvgLinePath(
  value: readonly Value[],
  { readX, readY }: GraphSvgScale
): string {
  const before = [undefined, ...value]
  return value
    .map((each, index) => {
      if (each === undefined) {
        return ''
      }
      const command = readCommand(before.at(index))
      return `${command}${String(readX(index))} ${String(readY(each))}`
    })
    .join('')
}
