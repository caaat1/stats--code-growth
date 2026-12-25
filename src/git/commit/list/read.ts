import type { GitCommit } from '../../commit.ts'
import { runGit } from '../../run.ts'

const HEADER = /^> (?<date>\S+) (?<tree>[\da-f]{40,}) (?<name>.*)$/sv

type Draft = Readonly<Omit<GitCommit, 'path'> & { path: string[] }>

function parseHeader(token: string): Draft | undefined {
  const { date, name, tree } = HEADER.exec(token)?.groups ?? {}
  if (date === undefined || name === undefined || tree === undefined) {
    return undefined
  }
  return { date, name, path: [], tree }
}

function parseLog(log: string): GitCommit[] {
  const commit: Draft[] = []
  for (const token of log.split('\0')) {
    const header = parseHeader(token)
    if (header === undefined) {
      commit.at(-1)?.path.push(token.replace(/^\n/v, ''))
    } else {
      commit.push(header)
    }
  }
  return commit
}

export async function readGitCommitList(
  rootDirectory: string
): Promise<GitCommit[]> {
  return parseLog(
    await runGit(
      rootDirectory,
      '-c',
      'log.showRoot=true',
      'log',
      '--diff-merges=first-parent',
      '--first-parent',
      '--format=> %cI %T %h %s',
      '--name-only',
      '--no-renames',
      '--relative',
      '--reverse',
      '-z'
    )
  )
}
