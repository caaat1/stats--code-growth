import { runProcess } from '../process/run.ts'

export async function runGit(
  rootDirectory: string,
  ...argument: readonly string[]
): Promise<string> {
  return await runProcess({ argument, command: 'git', cwd: rootDirectory })
}
