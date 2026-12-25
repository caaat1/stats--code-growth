import { globMetacharacter } from '../../../glob/metacharacter.ts'
import { normalizeGlob } from '../../../glob/normalize.ts'

export function expandConfigIncludeEntry(entry: string): string {
  if (globMetacharacter.test(entry)) {
    return normalizeGlob(entry)
  }
  return normalizeGlob(`${entry}/**/*`)
}
