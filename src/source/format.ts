import { loadPrettier } from '../prettier/load.ts'

export async function formatSource(
  rootDirectory: string,
  path: string,
  source: string
): Promise<string> {
  const prettier = loadPrettier(rootDirectory)
  if (prettier === undefined) {
    return source
  }
  const option = await prettier.resolveConfig(path)
  return await prettier.format(source, { ...option, filepath: path })
}
