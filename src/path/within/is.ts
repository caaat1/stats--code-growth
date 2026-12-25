import nodePath from 'node:path'

const PATH_SEPARATOR = /[\/\\]/v

export function isPathWithin(
  path: string,
  pattern: readonly string[]
): boolean {
  const segment = path.split(PATH_SEPARATOR)
  return segment.keys().some((index) => {
    const folderOrSelf = segment.slice(0, index + 1).join('/')
    return pattern.some((each) =>
      nodePath.posix.matchesGlob(folderOrSelf, each)
    )
  })
}
