import { runGit } from '../../../run.ts'
import type { GitTreeFile } from '../../file.ts'

const REGULAR_FILE = /^100\d{3} blob (?<object>[\da-f]+)\t(?<path>.+)$/sv

function parseFile(line: string): GitTreeFile[] {
  const { object, path } = REGULAR_FILE.exec(line)?.groups ?? {}
  if (object === undefined || path === undefined) {
    return []
  }
  return [{ object, path }]
}

export async function readGitTreeFileList(
  rootDirectory: string,
  tree: string
): Promise<GitTreeFile[]> {
  const listing = await runGit(rootDirectory, 'ls-tree', '-r', '-z', tree)
  return listing.split('\0').flatMap((each) => parseFile(each))
}
