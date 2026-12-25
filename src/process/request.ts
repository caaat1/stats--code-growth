export type ProcessRequest = Readonly<{
  argument: readonly string[]
  command: string
  cwd?: string
  input?: string
}>
