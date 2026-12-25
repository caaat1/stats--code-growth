type TotalAveragePerFile = Readonly<{ file: number }>

type TotalAveragePerFileAndLine = Readonly<{ file: number; line: number }>

export type TotalAverage = Readonly<{
  byte: Readonly<{ per: TotalAveragePerFileAndLine }>
  line: Readonly<{ per: TotalAveragePerFile }>
}>
