import nodePath from 'node:path'

function deriveAbove(path: string): string[] {
  const directory = nodePath.posix.dirname(path)
  if (directory === '.') {
    return []
  }
  return [directory, ...deriveAbove(directory)]
}

export function deriveDirectoryList(path: readonly string[]): string[] {
  return [...new Set(path.flatMap((each) => deriveAbove(each)))]
}
