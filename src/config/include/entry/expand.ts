import { globMetacharacter } from '../../../glob/metacharacter.ts'

export function expandConfigIncludeEntry(entry: string): string {
  if (globMetacharacter.test(entry)) {
    return entry
  }
  return `${entry}/**/*`
}
