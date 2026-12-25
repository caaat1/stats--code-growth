import { deriveDirectoryList } from '../../directory/list/derive.ts'
import { readGitTreeFileList } from '../../git/tree/file/list/read.ts'
import { writeGitTree } from '../../git/tree/write.ts'
import type { Config } from '../../config.ts'
import type { ConfigEntry } from '../entry.ts'
import { isConfigMeasuredPath } from '../measured/path/is.ts'

export async function findConfigEntry(
  config: Config,
  rootDirectory: string
): Promise<ConfigEntry> {
  const tree = await writeGitTree(rootDirectory)
  const file = await readGitTreeFileList(rootDirectory, tree)
  const directory = deriveDirectoryList(file.map(({ path }) => path))
  return {
    directory: directory.filter((each) => isConfigMeasuredPath(config, each)),
    file: file.filter(({ path }) => isConfigMeasuredPath(config, path)),
  }
}
