import { normalizeGlob } from '../../../glob/normalize.ts'
import { isPathWithin } from '../../../path/within/is.ts'

export function isConfigTestPath(
  test: readonly string[],
  path: string
): boolean {
  return isPathWithin(
    path,
    test.map((each) => normalizeGlob(each))
  )
}
