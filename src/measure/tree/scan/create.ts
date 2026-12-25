import { findConfigEntry } from '../../../config/entry/find.ts'
import { isConfigTestPath } from '../../../config/test/path/is.ts'
import type { Config } from '../../../config.ts'
import { readGitBlobList } from '../../../git/blob/list/read.ts'
import type { Measure } from '../../../measure.ts'
import { addTotal } from '../../../total/add.ts'
import { createTotal } from '../../../total/create.ts'
import type { Total } from '../../../total.ts'

const ALLOCATION_UNIT = 4096

type Content = Readonly<Pick<Buffer, 'byteLength' | 'toString'>>

type Count = Readonly<{
  path: string
  total: Required<Total>
}>

type MeasureTreeScan = (tree: string) => Promise<Measure>

function countContent(content: Content): Required<Total> {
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

export function createMeasureTreeScan(
  config: Config,
  rootDirectory: string
): MeasureTreeScan {
  const counted = new Map<string, Required<Total>>()

  async function countObject(object: readonly string[]): Promise<undefined> {
    const fresh = [...new Set(object)].filter((each) => !counted.has(each))
    const content = await readGitBlobList(rootDirectory, fresh)
    for (const [index, each] of content.entries()) {
      counted.set(fresh.at(index) ?? '', countContent(each))
    }
  }

  async function scan(tree: string): Promise<Measure> {
    const { directory, file } = await findConfigEntry(
      config,
      rootDirectory,
      tree
    )
    await countObject(file.map(({ object }) => object))
    const count: Count[] = [
      ...directory.map((path) => ({
        path,
        total: { ...createTotal(), directory: 1 },
      })),
      ...file.map(({ object, path }) => ({
        path,
        total: counted.get(object) ?? createTotal(),
      })),
    ]
    const { test = [] } = config
    return {
      test: sumCount(count.filter(({ path }) => isConfigTestPath(test, path))),
      total: sumCount(count),
    }
  }

  return scan
}
