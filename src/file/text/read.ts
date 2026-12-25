import { readFileContent } from '../content/read.ts'

export async function readFileText(path: string): Promise<string> {
  const content = await readFileContent(path)
  return content.toString('utf8')
}
