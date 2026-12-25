import { isFileExisting } from '../is.ts'

export async function filterFileExistingList(
  path: readonly string[]
): Promise<string[]> {
  const existence = await Promise.all(
    path.map(async (each) => await isFileExisting(each))
  )
  return path
    .entries()
    .filter(([index]) => existence.at(index) ?? false)
    .map(([, each]) => each)
    .toArray()
}
