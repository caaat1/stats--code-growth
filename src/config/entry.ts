import type { GitTreeFile } from '../git/tree/file.ts'

export type ConfigEntry = Readonly<{
  directory: readonly string[]
  file: readonly GitTreeFile[]
}>
