import { readdir } from 'node:fs/promises'

export async function readFileNameList(directory: string): Promise<string[]> {
  /* eslint-disable-next-line security/detect-non-literal-fs-filename --
     the folder is the measured project's stats (user, 2026-12-25) */
  return await readdir(directory)
}
