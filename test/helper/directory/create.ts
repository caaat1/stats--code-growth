import { once } from 'node:events'
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import nodePath from 'node:path'

import { writeFileText } from '../../../src/file/text/write.ts'

const created: string[] = []
const removal: Promise<undefined>[] = []

async function removeOnExit(): Promise<undefined> {
  await once(process, 'beforeExit')
  await Promise.all(
    created.map(async (each) => {
      await rm(each, { force: true, recursive: true })
    })
  )
}

export async function createDirectory(
  file: Readonly<Record<string, string>>,
  parent: string = tmpdir()
): Promise<string> {
  if (removal.length === 0) {
    removal.push(removeOnExit())
  }
  const directory = await mkdtemp(nodePath.join(parent, '-test-'))
  created.push(directory)
  await Promise.all(
    Object.entries(file).map(async ([path, content]) => {
      await writeFileText(nodePath.join(directory, path), content)
    })
  )
  return directory
}
