export type GraphTally = Readonly<{
  byte: number
  byteAllocated?: number
  bytePerEntry?: number
  bytePerFile: number
  bytePerLine: number
  entry?: number
  file: number
  line: number
  linePerEntry?: number
  linePerFile: number
}>
