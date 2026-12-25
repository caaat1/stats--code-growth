import nodePath from 'node:path'

import { readFileText } from '../../file/text/read.ts'
import { findPageDirectory } from '../../page/directory/find.ts'
import { pageFile } from '../../page/file.ts'
import type { StatsPage } from '../page.ts'
import type { StatsPath } from '../path.ts'

export async function readStatsPage(path: StatsPath): Promise<StatsPage[]> {
  const pageDirectory = await findPageDirectory()
  return await Promise.all(
    pageFile.map(async (file) => ({
      file,
      path: nodePath.join(path.directory, file),
      source: await readFileText(nodePath.join(pageDirectory, file)),
    }))
  )
}
