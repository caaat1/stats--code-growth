import { writeFileText } from '../../file/text/write.ts'
import { formatSource } from '../../source/format.ts'

export async function writeStatsFile(
  rootDirectory: string,
  path: string,
  source: string
): Promise<undefined> {
  await writeFileText(path, await formatSource(rootDirectory, path, source))
}
