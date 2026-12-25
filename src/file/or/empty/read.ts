import { readFileText } from '../../text/read.ts'

export async function readFileOrEmpty(path: string): Promise<string> {
  try {
    return await readFileText(path)
  } catch {
    return ''
  }
}
