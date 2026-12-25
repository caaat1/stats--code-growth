import nodePath from 'node:path'

import { readErrorCode } from '../../error/code/read.ts'
import { readErrorMessage } from '../../error/message/read.ts'
import { readFileNameList } from '../../file/name/list/read.ts'
import { readFileText } from '../../file/text/read.ts'
import { message } from '../../message.ts'
import type { Snapshot } from '../../snapshot.ts'
import type { SnapshotFile } from '../file.ts'
import { isSnapshot } from '../is.ts'

function compareFilename(left: string, right: string): number {
  return Number(left > right) - Number(left < right)
}

async function readFilenameList(dataDirectory: string): Promise<string[]> {
  try {
    return await readFileNameList(dataDirectory)
  } catch (error) {
    if (readErrorCode(error) === 'ENOENT') {
      return []
    }
    throw new Error(
      message.problem.fileUnreadable(dataDirectory, readErrorMessage(error)),
      { cause: error }
    )
  }
}

async function readSnapshot(path: string): Promise<Snapshot> {
  const value: unknown = JSON.parse(await readFileText(path))
  if (isSnapshot(value)) {
    return value
  }
  throw new Error(message.problem.snapshotMalformed(path))
}

export async function readSnapshotFile(
  dataDirectory: string
): Promise<SnapshotFile[]> {
  const found = await readFilenameList(dataDirectory)
  const filename = found
    .filter((each) => each.endsWith('.json'))
    .toSorted(compareFilename)
  return await Array.fromAsync(filename, async (each) => ({
    filename: each,
    snapshot: await readSnapshot(nodePath.join(dataDirectory, each)),
  }))
}
