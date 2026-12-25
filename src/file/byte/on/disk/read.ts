import { stat } from 'node:fs/promises'

const STAT_BLOCK = 512

export async function readFileByteOnDisk(path: string): Promise<number> {
  /* eslint-disable-next-line security/detect-non-literal-fs-filename --
     the paths come from the measured project (user, 2026-12-25) */
  const { blocks } = await stat(path)
  return blocks * STAT_BLOCK
}
