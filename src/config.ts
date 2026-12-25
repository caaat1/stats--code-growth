export type Config = Readonly<{
  include: readonly string[]
  project?: string
  exclude?: readonly string[]
  test?: readonly string[]
}>
