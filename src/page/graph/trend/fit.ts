const DEGREE = 2

type Vector = readonly number[]

function multiply(left: Vector, right: Vector, known: Vector): number {
  let sum = 0
  for (const index of known) {
    sum += (left.at(index) ?? 0) * (right.at(index) ?? 0)
  }
  return sum
}

function project(vector: Vector, direction: Vector, known: Vector): Vector {
  const share =
    multiply(vector, direction, known) / multiply(direction, direction, known)
  return direction.map((each) => each * share)
}

function subtract(left: Vector, right: Vector): Vector {
  return left.map((each, index) => each - (right.at(index) ?? 0))
}

function createDirection(position: Vector, known: Vector): readonly Vector[] {
  const direction: Vector[] = []
  for (let power = 0; power <= DEGREE; power += 1) {
    let rest: Vector = position.map((each) => each ** power)
    for (const each of direction) {
      rest = subtract(rest, project(rest, each, known))
    }
    direction.push(rest)
  }
  return direction
}

function sumAt(part: readonly Vector[], index: number): number {
  let sum = 0
  for (const each of part) {
    sum += each.at(index) ?? 0
  }
  return sum
}

function fitAt(
  value: number | undefined,
  part: readonly Vector[],
  index: number
): number | undefined {
  if (value === undefined) {
    return undefined
  }
  return sumAt(part, index)
}

export function fitPageGraphTrend(
  value: readonly (number | undefined)[]
): (number | undefined)[] {
  const position = value.keys().toArray()
  const known = position.filter((index) => value.at(index) !== undefined)
  if (known.length <= DEGREE) {
    return [...value]
  }
  const vector = value.map((each = 0) => each)
  const part = createDirection(position, known).map((each) =>
    project(vector, each, known)
  )
  return value.map((each, index) => fitAt(each, part, index))
}
