import nodePath from 'node:path'

export function normalizeGlob(pattern: string): string {
  return nodePath.posix.normalize(pattern).replace(/(?<=.)\/$/v, '')
}
