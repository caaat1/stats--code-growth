type Option = Readonly<Record<string, unknown>>

type FileInfo = Readonly<{ inferredParser: string | null }>

export type Prettier = Readonly<{
  format: (source: string, option: Option) => Promise<string>
  getFileInfo: (path: string, option: Option) => Promise<FileInfo>
  resolveConfig: (path: string) => Promise<Option | null>
}>
