import { readFile } from 'node:fs/promises'

export async function readFileContent(path: string): Promise<Buffer> {
  /* eslint-disable-next-line security/detect-non-literal-fs-filename --
     the paths come from the measured project (user, 2026-12-25) */
  return await readFile(path)
}
