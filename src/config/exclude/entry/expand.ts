import { globMetacharacter } from '../../../glob/metacharacter.ts'

const CONTENT = '/**'

export function expandConfigExcludeEntry(entry: string): string[] {
  if (!globMetacharacter.test(entry)) {
    return [entry, `${entry}${CONTENT}`]
  }
  if (entry.endsWith(CONTENT)) {
    return [entry.slice(0, -CONTENT.length), entry]
  }
  return [entry]
}
