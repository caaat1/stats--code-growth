type Option = Readonly<Record<string, unknown>>

export type Prettier = Readonly<{
  format: (source: string, option: Option) => Promise<string>
  resolveConfig: (path: string) => Promise<Option | null>
}>
