import { findConfigEntry } from '../config/entry/find.ts'
import { isConfigTestPath } from '../config/test/path/is.ts'
import type { Config } from '../config.ts'
import { readGitBlobList } from '../git/blob/list/read.ts'
import type { Measure } from '../measure.ts'
import { addTotal } from '../total/add.ts'
import { createTotal } from '../total/create.ts'
import type { Total } from '../total.ts'

const ALLOCATION_UNIT = 4096

type Content = Readonly<Pick<Buffer, 'byteLength' | 'toString'>>

type Count = Readonly<{
  path: string
  total: Required<Total>
}>

function countContent(content: Content | undefined): Required<Total> {
  if (content === undefined) {
    return createTotal()
  }
  return {
    byte: content.byteLength,
    byteAllocated:
      Math.ceil(content.byteLength / ALLOCATION_UNIT) * ALLOCATION_UNIT,
    directory: 0,
    file: 1,
    line: content.toString().split('\n').length - 1,
  }
}

function sumCount(count: readonly Count[]): Required<Total> {
  let sum = createTotal()
  for (const { total } of count) {
    sum = addTotal(sum, total)
  }
  return sum
}

export async function scanMeasure(
  config: Config,
  rootDirectory: string
): Promise<Measure> {
  const { directory, file } = await findConfigEntry(config, rootDirectory)
  const content = await readGitBlobList(
    rootDirectory,
    file.map(({ object }) => object)
  )
  const count: Count[] = [
    ...directory.map((path) => ({
      path,
      total: { ...createTotal(), directory: 1 },
    })),
    ...file.map(({ path }, index) => ({
      path,
      total: countContent(content.at(index)),
    })),
  ]
  const { test = [] } = config
  return {
    test: sumCount(count.filter(({ path }) => isConfigTestPath(test, path))),
    total: sumCount(count),
  }
}
