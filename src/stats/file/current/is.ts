import { readFileOrEmpty } from '../../../file/or/empty/read.ts'
import { normalizeSourceNewline } from '../../../source/newline/normalize.ts'
import { formatSource } from '../../../source/format.ts'

export async function isStatsFileCurrent(
  rootDirectory: string,
  path: string,
  source: string
): Promise<boolean> {
  const written = await readFileOrEmpty(path)
  const [expected, actual] = await Promise.all([
    formatSource(rootDirectory, path, source),
    formatSource(rootDirectory, path, normalizeSourceNewline(written)),
  ])
  return expected === actual
}
