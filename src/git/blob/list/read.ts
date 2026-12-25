import { readProcessOutput } from '../../../process/output/read.ts'

const LINE_FEED = '\n'

function readSize(header: string): number {
  return Number(header.slice(header.lastIndexOf(' ') + 1))
}

export async function readGitBlobList(
  rootDirectory: string,
  object: readonly string[]
): Promise<Buffer[]> {
  const output = await readProcessOutput({
    argument: ['cat-file', '--batch'],
    command: 'git',
    cwd: rootDirectory,
    input: object.map((each) => `${each}${LINE_FEED}`).join(''),
  })
  const blob: Buffer[] = []
  let offset = 0
  while (blob.length < object.length) {
    const start = output.indexOf(LINE_FEED, offset) + 1
    const end = start + readSize(output.toString('utf8', offset, start - 1))
    blob.push(output.subarray(start, end))
    offset = end + 1
  }
  return blob
}
