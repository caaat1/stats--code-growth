export type CliOutput = Readonly<{
  line: (text: string) => undefined
  problem: (text: string) => undefined
}>
