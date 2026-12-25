export type GitCommit = Readonly<{
  date: string
  name: string
  path: readonly string[]
  tree: string
}>
