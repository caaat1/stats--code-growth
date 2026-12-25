import { globMetacharacter } from '../../../glob/metacharacter.ts'
import { normalizeGlob } from '../../../glob/normalize.ts'

const CONTENT = '/**'

export function expandConfigExcludeEntry(entry: string): string[] {
  const pattern = normalizeGlob(entry)
  if (!globMetacharacter.test(pattern)) {
    return [pattern, `${pattern}${CONTENT}`]
  }
  if (pattern.endsWith(CONTENT)) {
    return [pattern.slice(0, -CONTENT.length), pattern]
  }
  return [pattern]
}
