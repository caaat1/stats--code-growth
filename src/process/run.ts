import { readProcessOutput } from './output/read.ts'
import type { ProcessRequest } from './request.ts'

export async function runProcess(request: ProcessRequest): Promise<string> {
  const output = await readProcessOutput(request)
  return output.toString('utf8')
}
