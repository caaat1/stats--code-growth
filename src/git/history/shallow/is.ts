import { runGit } from '../../run.ts'

export async function isGitHistoryShallow(
  rootDirectory: string
): Promise<boolean> {
  const answer = await runGit(
    rootDirectory,
    'rev-parse',
    '--is-shallow-repository'
  )
  return answer.trim() === 'true'
}
