import { runGit } from '../run.ts'

export async function writeGitTree(rootDirectory: string): Promise<string> {
  const tree = await runGit(rootDirectory, 'write-tree')
  return tree.trim()
}
