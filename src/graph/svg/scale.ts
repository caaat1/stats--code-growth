export type GraphSvgScale = Readonly<{
  readX: (index: number) => number
  readY: (value: number) => number
  tick: readonly number[]
}>
