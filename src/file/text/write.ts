import { mkdir, writeFile } from 'node:fs/promises'
import nodePath from 'node:path'

export async function writeFileText(
  path: string,
  text: string
): Promise<undefined> {
  /* eslint-disable-next-line security/detect-non-literal-fs-filename --
     the folders are the measured project's stats (user, 2026-12-25) */
  await mkdir(nodePath.dirname(path), { recursive: true })

  /* eslint-disable-next-line security/detect-non-literal-fs-filename --
     the files are the measured project's stats (user, 2026-12-25) */
  await writeFile(path, text)
}
