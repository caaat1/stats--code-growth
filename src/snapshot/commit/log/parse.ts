import { snapshotCommitLogMarker } from './marker.ts'

function parseCommit(text: string): [filename: string, commit: string][] {
  const [commit = '', ...path] = text.split('\n')
  return path
    .map((each) => each.trim().split('/').at(-1) ?? '')
    .filter((filename) => filename.endsWith('.json'))
    .map((filename) => [filename, commit.trim()])
}

export function parseSnapshotCommitLog(log: string): Map<string, string> {
  const commit = `\n${log}`.split(`\n${snapshotCommitLogMarker}`).slice(1)
  return new Map(commit.toReversed().flatMap((each) => parseCommit(each)))
}
