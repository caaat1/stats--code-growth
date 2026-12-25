const BASE = 10
const DOUBLE = 2
const QUINTUPLE = 5
const STEP_COUNT = 5

export function findGraphSvgScaleStep(max: number): number {
  const least = Math.max(max / STEP_COUNT, 1)
  const magnitude = BASE ** Math.floor(Math.log10(least))
  const factor = [1, DOUBLE, QUINTUPLE].find(
    (each) => each * magnitude >= least
  )
  return (factor ?? BASE) * magnitude
}
