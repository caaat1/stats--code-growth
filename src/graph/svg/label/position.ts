const GAP = 18

export function positionGraphSvgLabel(target: readonly number[]): number[] {
  const position: number[] = []
  for (const each of target) {
    position.push(Math.max(each, (position.at(-1) ?? -Infinity) + GAP))
  }
  return position
}
