import nodePath from 'node:path'

const PATH_SEPARATOR = /[\/\\]/v

export function isConfigTestPath(
  test: readonly string[],
  path: string
): boolean {
  const segment = path.split(PATH_SEPARATOR)
  return segment.keys().some((index) => {
    const folderOrSelf = segment.slice(0, index + 1).join('/')
    return test.some((pattern) =>
      nodePath.posix.matchesGlob(folderOrSelf, pattern)
    )
  })
}
